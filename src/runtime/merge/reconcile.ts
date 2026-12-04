import * as gitx from '../../gitx.js'
import { WorktreeTask } from '../../models.js'
import { id8 } from '../prompt.js'
import { addPendingStash, repoIdentity, RuntimeContext } from '../types.js'
import { tryRestoreOriginal } from './execute.js'

/**
 * Reconcile journals left behind by a crash/restart. Only journals whose repo
 * identity matches the live repo are touched; anything else is flagged for
 * manual handling. Uses the real Git state as the source of truth.
 */
export async function reconcilePendingOps(
  ctx: RuntimeContext,
): Promise<Array<{ taskId: string; status: 'recovered' | 'needs-manual'; message: string }>> {
  const out: Array<{ taskId: string; status: 'recovered' | 'needs-manual'; message: string }> = []
  for (const task of ctx.store.listTasks()) {
    const op = task.pendingOp
    if (!op) continue
    try {
      const result = await reconcileOne(ctx, task)
      out.push({ taskId: task.id, ...result })
    } catch (error) {
      task.pendingOp = { ...op, recoveryStatus: 'needs-manual', updatedAt: Date.now() }
      ctx.store.putTask(task)
      out.push({ taskId: task.id, status: 'needs-manual', message: error instanceof Error ? error.message : String(error) })
    }
  }
  return out
}

async function reconcileOne(ctx: RuntimeContext, task: WorktreeTask): Promise<{ status: 'recovered' | 'needs-manual'; message: string }> {
  const op = task.pendingOp!
  const repoPath = task.repoPath

  const identity = await repoIdentity(ctx, repoPath).catch(() => null)
  if (!identity || identity !== op.repoIdentity) {
    task.pendingOp = { ...op, recoveryStatus: 'needs-manual', updatedAt: Date.now() }
    ctx.store.putTask(task)
    return { status: 'needs-manual', message: '仓库身份不匹配，需人工确认' }
  }

  if (op.stashRef && !(task.pendingStashes || []).some((s) => s.sha === op.stashRef)) {
    const exists = (await gitx.stashListEntries(ctx.gitPath, repoPath)).some((s) => s.sha === op.stashRef)
    addPendingStash(task, {
      sha: op.stashRef,
      source: 'merge',
      ref: `dsh-wt:${id8(task.id)}:merge`,
      createdAt: op.startedAt,
      files: exists ? await gitx.stashFiles(ctx.gitPath, repoPath, op.stashRef) : [],
      unverified: !exists,
    })
  }

  if (op.mergeCommit) {
    const restored = await tryRestoreOriginal(ctx, task, op.originalRef)
    if (!restored) {
      task.pendingOp = { ...op, recoveryStatus: 'needs-manual', updatedAt: Date.now() }
      ctx.store.putTask(task)
      return { status: 'needs-manual', message: '合并已提交但无法切回原分支，需人工切回' }
    }
    task.pendingOp = undefined
    ctx.partials.delete(task.id)
    ctx.store.putTask(task)
    return { status: 'recovered', message: '已恢复原分支' }
  }

  if (await gitx.hasMergeHead(ctx.gitPath, repoPath)) await gitx.mergeAbort(ctx.gitPath, repoPath)

  let mergedNow = false
  if (op.expectedTip) {
    try {
      mergedNow = await gitx.isAncestor(ctx.gitPath, repoPath, op.expectedTip, task.baseBranch)
    } catch {
      mergedNow = false
    }
  }
  if (mergedNow) {
    task.mergedAt = task.mergedAt || Date.now()
    task.mergedBranchTip = op.expectedTip || undefined
    const head = await gitx.revParse(ctx.gitPath, repoPath, task.baseBranch)
    if (head) task.mergedCommit = head
    const restored = await tryRestoreOriginal(ctx, task, op.originalRef)
    if (!restored) {
      task.pendingOp = {
        ...op,
        step: 'merge-committed',
        mergeCommit: task.mergedCommit || head || op.mergeCommit || null,
        recoveryStatus: 'needs-manual',
        updatedAt: Date.now(),
      }
      ctx.store.putTask(task)
      return { status: 'needs-manual', message: '已补记合并结果，但未能切回原分支，需人工切回' }
    }
    task.pendingOp = undefined
    ctx.store.putTask(task)
    return { status: 'recovered', message: '补记合并结果并恢复原分支' }
  }

  const restored = await tryRestoreOriginal(ctx, task, op.originalRef)
  task.pendingOp = undefined
  ctx.store.putTask(task)
  return restored
    ? { status: 'recovered', message: '已清理未完成的合并并恢复原分支' }
    : { status: 'needs-manual', message: '未能切回原分支，需人工处理' }
}
