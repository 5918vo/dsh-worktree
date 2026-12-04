import { randomUUID } from 'node:crypto'
import * as gitx from '../../gitx.js'
import { WorktreeTask } from '../../models.js'
import { conflictFiles, id8 } from '../prompt.js'
import {
  addPendingStash,
  assertAgentIdle,
  assertNoInProgress,
  MergeOptions,
  needTask,
  repoIdentity,
  RuntimeContext,
  TaskError,
  withRepoLock,
} from '../types.js'
import { buildMergePreflight } from './preflight.js'
import { runMergePreview } from './preview.js'

/** Try to put the main repo back on the journal's original branch/commit. */
export async function tryRestoreOriginal(
  ctx: RuntimeContext,
  task: WorktreeTask,
  originalRef: { branch: string | null; sha: string | null },
): Promise<boolean> {
  const repoPath = task.repoPath
  try {
    const cur = await gitx.currentBranch(ctx.gitPath, repoPath)
    const head = await gitx.revParse(ctx.gitPath, repoPath, 'HEAD')
    if (originalRef.branch) {
      if (cur === originalRef.branch) return true
      await gitx.switchBranch(ctx.gitPath, repoPath, originalRef.branch)
      return true
    }
    if (originalRef.sha) {
      if (head === originalRef.sha) return true
      await gitx.checkoutDetach(ctx.gitPath, repoPath, originalRef.sha)
      return true
    }
    return false
  } catch {
    return false
  }
}

export async function mergeTask(ctx: RuntimeContext, id: string, opts: MergeOptions = {}): Promise<WorktreeTask> {
  const task = needTask(ctx, id)
  return withRepoLock(ctx, task.repoPath, '合并', () => mergeLocked(ctx, task, opts))
}

async function mergeLocked(ctx: RuntimeContext, task: WorktreeTask, opts: MergeOptions = {}): Promise<WorktreeTask> {
  if (task.cleanedAt) throw new TaskError('worktree 已清理，分支若仍在可手动合并')
  assertAgentIdle(ctx, task)
  const repoPath = task.repoPath
  const switchToBase = opts.switchToBase === true
  const restoreAfter = opts.restoreAfter !== undefined ? opts.restoreAfter : opts.restoreTo !== false
  const dirtyStrategy = opts.dirtyStrategy || 'refuse'

  if (task.pendingOp && task.pendingOp.mergeCommit) {
    throw new TaskError('合并已提交，只能恢复原分支，不能再次合并', 409, 'merge-committed')
  }
  if (task.pendingOp) {
    throw new TaskError('存在未完成的合并操作，请先通过启动对账或手动恢复处理', 409, 'pending-op')
  }
  if (!(await gitx.branchExists(ctx.gitPath, repoPath, task.branch))) {
    throw new TaskError(`任务分支不存在：${task.branch}`)
  }
  await assertNoInProgress(ctx, repoPath)

  const cur = await gitx.currentBranch(ctx.gitPath, repoPath)
  const headSha = await gitx.revParse(ctx.gitPath, repoPath, 'HEAD')
  const originalRef = { branch: cur, sha: headSha }

  // Step 1: write the intent (journal) before touching anything.
  task.pendingOp = {
    operationId: randomUUID(),
    kind: 'merge',
    taskId: task.id,
    repoIdentity: await repoIdentity(ctx, repoPath),
    step: 'preflight',
    originalRef,
    expectedTip: opts.expectedTip || null,
    expectedBase: opts.expectedBase || null,
    recoveryStatus: 'pending',
    startedAt: Date.now(),
  }
  ctx.store.putTask(task)

  let switched = false
  let mergeCommitted = false
  try {
    // Step 2: re-run preflight under the lock.
    const pf = await buildMergePreflight(ctx, task, { switchToBase, restoreAfter, internal: true })
    if (pf.blockers.some((b) => b.code === 'conflict')) {
      const b = pf.blockers.find((x) => x.code === 'conflict')!
      throw new TaskError(b.message, 409, 'conflict')
    }
    const hard = pf.blockers.filter((b) => b.code !== 'dirty-blocks-switch')
    if (hard.length) {
      const b = hard[0]!
      const status = b.code === 'repo-busy' || b.code === 'base-checked-out-elsewhere' || b.code === 'other-reviewing' ? 409 : 412
      throw new TaskError(b.message, status, b.code)
    }

    // Step 3: stash blocking changes when requested.
    if (pf.blockers.some((b) => b.code === 'dirty-blocks-switch')) {
      if (dirtyStrategy !== 'stash') {
        const b = pf.blockers.find((x) => x.code === 'dirty-blocks-switch')!
        throw new TaskError(b.message, 409, 'dirty-blocks-switch')
      }
      task.pendingOp.step = 'stash'
      task.pendingOp.updatedAt = Date.now()
      ctx.store.putTask(task)
      const message = `dsh-wt:${id8(task.id)}:merge:${Date.now()}`
      let stashRef: string
      try {
        stashRef = await gitx.stashPushSha(ctx.gitPath, repoPath, message)
      } catch (error) {
        throw new TaskError(`保存到 stash 失败：${error instanceof Error ? error.message : String(error)}`, 409, 'stash-failed')
      }
      task.pendingOp.stashRef = stashRef
      task.pendingOp.updatedAt = Date.now()
      ctx.store.putTask(task)
      addPendingStash(task, {
        sha: stashRef,
        source: 'merge',
        ref: message,
        createdAt: Date.now(),
        files: await gitx.stashFiles(ctx.gitPath, repoPath, stashRef),
      })
      ctx.store.putTask(task)
    }

    // Step 4: switch to base branch when needed.
    const before = await gitx.currentBranch(ctx.gitPath, repoPath)
    if (before !== task.baseBranch) {
      task.pendingOp.step = 'switch'
      task.pendingOp.updatedAt = Date.now()
      ctx.store.putTask(task)
      try {
        await gitx.switchBranch(ctx.gitPath, repoPath, task.baseBranch)
        switched = true
      } catch (error) {
        const nowRef = await gitx.currentBranch(ctx.gitPath, repoPath)
        if (nowRef === task.baseBranch) switched = true
        else throw new TaskError(`切换到基线分支失败：${error instanceof Error ? error.message : String(error)}`, 409, 'switch-failed')
      }
    }

    // Step 5: verify SHAs and conflict state.
    task.pendingOp.step = 'verify'
    task.pendingOp.updatedAt = Date.now()
    ctx.store.putTask(task)
    const curTip = await gitx.revParse(ctx.gitPath, repoPath, task.branch)
    const curBase = await gitx.revParse(ctx.gitPath, repoPath, task.baseBranch)
    const pre = await runMergePreview(ctx, task, curTip, curBase)
    if (pre.applicable !== false && pre.conflict) {
      const detail = (pre.conflictFiles || []).length ? `冲突文件：${(pre.conflictFiles || []).join('、')}。` : ''
      throw new TaskError(`无法自动合并：与 ${task.baseBranch} 存在冲突。${detail}`, 409, 'conflict')
    }
    if (opts.expectedTip && curTip !== opts.expectedTip) throw new TaskError('任务分支已变化，请重新预检后再合并', 409, 'stale')
    if (opts.expectedBase && curBase !== opts.expectedBase) throw new TaskError('基线分支已变化，请重新预检后再合并', 409, 'stale')
    if (pre.applicable !== false && pre.supported !== false && pre.checked === false) {
      throw new TaskError('无法完成合并前冲突预检，已阻止合并；请重试，或升级 Git 后再合并', 409, 'precheck-unavailable')
    }
    const mergeSha = opts.expectedTip || curTip
    if (!mergeSha) throw new TaskError('无法解析任务分支提交', 409, 'stale')

    // Step 6: merge by SHA using requested strategy.
    task.pendingOp.step = 'merge'
    task.pendingOp.updatedAt = Date.now()
    ctx.store.putTask(task)
    const strategy = opts.strategy === 'squash' || opts.strategy === 'ff-only' ? opts.strategy : 'no-ff'
    try {
      const customMsg = (opts.commitMessage || opts.squashMessage || '').trim()
      const msg = (strategy === 'squash' && customMsg) ? customMsg : gitx.mergeCommitMessage(task)
      if (strategy === 'squash') {
        await gitx.mergeSquash(ctx.gitPath, repoPath, mergeSha, msg, opts.timeoutMs)
      } else if (strategy === 'ff-only') {
        await gitx.mergeFFOnly(ctx.gitPath, repoPath, mergeSha, opts.timeoutMs)
      } else {
        await gitx.mergeNoFF(ctx.gitPath, repoPath, mergeSha, opts.timeoutMs, msg)
      }
    } catch (error) {
      const err = error as any
      const text = error instanceof Error ? error.message : String(error)
      await gitx.mergeAbort(ctx.gitPath, repoPath)
      if (err && err.timedOut) throw new TaskError('合并超时，已清理现场；请人工检查后重试', 409, 'timeout')
      if (strategy === 'ff-only' && /Not possible to fast-forward|fast-forward/i.test(text)) {
        throw new TaskError(`无法快进合并：${task.baseBranch} 已有新提交，请先同步基线或改用普通/压缩合并`, 409, 'ff-only-diverged')
      }
      if (/CONFLICT|Automatic merge failed/i.test(text)) {
        const files = conflictFiles(text)
        const detail = files.length ? `冲突文件：${files.join('、')}。` : ''
        throw new TaskError(`无法自动合并：与 ${task.baseBranch} 存在冲突。${detail}`, 409, 'conflict')
      }
      const summary = text.split(/\r?\n/).slice(-3).join(' ').slice(0, 400)
      throw new TaskError(`合并失败（钩子或 Git 错误）：${summary}`, 409, 'hook-failed')
    }

    mergeCommitted = true
    const mergeCommit = await gitx.revParse(ctx.gitPath, repoPath, 'HEAD')
    task.mergedAt = Date.now()
    task.mergedBranchTip = mergeSha
    if (mergeCommit) task.mergedCommit = mergeCommit
    if (cur && cur !== task.branch && !task.originalBranch) task.originalBranch = cur
    task.pendingOp.step = 'merge-committed'
    task.pendingOp.mergeCommit = mergeCommit || null
    task.pendingOp.updatedAt = Date.now()
    ctx.store.putTask(task)

    // Step 7: restore the original branch/commit (optional).
    if (switched && restoreAfter) {
      task.pendingOp.step = 'restore'
      task.pendingOp.updatedAt = Date.now()
      ctx.store.putTask(task)
      try {
        if (originalRef.branch) await gitx.switchBranch(ctx.gitPath, repoPath, originalRef.branch)
        else if (originalRef.sha) await gitx.checkoutDetach(ctx.gitPath, repoPath, originalRef.sha)
        else throw new Error('原分支与原提交都不可用')
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error)
        ctx.partials.set(task.id, { restoreFailed: true, reason })
        return task
      }
    }

    task.pendingOp = undefined
    ctx.store.putTask(task)
    return task
  } catch (error) {
    if (!mergeCommitted && switched) {
      try {
        if (originalRef.branch) await gitx.switchBranch(ctx.gitPath, repoPath, originalRef.branch)
        else if (originalRef.sha) await gitx.checkoutDetach(ctx.gitPath, repoPath, originalRef.sha)
      } catch {
        /* stay on base, reconcile will retry */
      }
    }
    if (!mergeCommitted && task.pendingOp) {
      task.pendingOp = undefined
      ctx.store.putTask(task)
    }
    throw error
  }
}

export async function syncBaselineTask(
  ctx: RuntimeContext,
  id: string,
  opts: { mode?: 'merge' | 'rebase'; timeoutMs?: number } = {},
): Promise<{ ok: true } | { ok: false; conflict: boolean; files: string[]; message: string }> {
  const task = needTask(ctx, id)
  return withRepoLock(ctx, task.repoPath, 'sync-baseline', async () => {
    assertAgentIdle(ctx, task)
    if (task.cleanedAt) throw new TaskError('worktree 已清理，无法同步基线', 409)
    const dirty = (await gitx.statusEntries(ctx.gitPath, task.worktreePath, true)).length
    if (dirty > 0) throw new TaskError(`worktree 有 ${dirty} 处未提交改动，请先提交后再同步基线`, 409, 'worktree-dirty')
    return gitx.syncBaseIntoWorktree(ctx.gitPath, task.worktreePath, task.baseBranch, opts.mode || 'merge', opts.timeoutMs)
  })
}

export async function pushTaskBranch(
  ctx: RuntimeContext,
  id: string,
  opts: { remote?: string; forceWithLease?: boolean } = {},
): Promise<{ remote: string; branch: string; output: string }> {
  const task = needTask(ctx, id)
  if (!task.branch) throw new TaskError('任务分支为空', 400)
  return gitx.pushBranch(ctx.gitPath, task.repoPath, task.branch, opts)
}

export async function createTaskPullRequest(
  ctx: RuntimeContext,
  id: string,
  opts: { title?: string; body?: string; draft?: boolean; remote?: string } = {},
): Promise<{ url: string; output: string }> {
  const task = needTask(ctx, id)
  if (!task.branch) throw new TaskError('任务分支为空', 400)
  await gitx.pushBranch(ctx.gitPath, task.repoPath, task.branch, { remote: opts.remote })
  return gitx.createPullRequest(task.repoPath, {
    base: task.baseBranch,
    head: task.branch,
    title: opts.title?.trim() || task.title,
    body: opts.body ?? task.description,
    draft: opts.draft,
  })
}

/** Retry restoring the original branch after a committed merge (never re-merges). */
export async function restoreAfterMerge(ctx: RuntimeContext, id: string): Promise<WorktreeTask> {
  const task = needTask(ctx, id)
  return withRepoLock(ctx, task.repoPath, '恢复原分支', async () => {
    const op = task.pendingOp
    if (!op || !op.mergeCommit) throw new TaskError('没有待恢复的合并操作', 409, 'not-committed')
    const target = op.originalRef.branch || op.originalRef.sha
    if (!target) throw new TaskError('原分支与原提交都不可用，无法恢复', 409, 'no-target')
    if (op.originalRef.branch) await gitx.switchBranch(ctx.gitPath, task.repoPath, op.originalRef.branch)
    else await gitx.checkoutDetach(ctx.gitPath, task.repoPath, op.originalRef.sha as string)
    task.pendingOp = undefined
    ctx.partials.delete(task.id)
    ctx.store.putTask(task)
    return task
  })
}
