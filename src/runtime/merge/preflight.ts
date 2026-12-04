import { normalizeCriteria } from '../../criteria.js'
import * as gitx from '../../gitx.js'
import { MergeBlocker, MergeBlockingFile, MergeConflictInfo, MergePreflight, WorktreeTask } from '../../models.js'
import { buildSwitchPreflight } from '../review.js'
import {
  assertAgentIdle,
  dirtySummary,
  needTask,
  otherReviewingTask,
  repoKey,
  RuntimeContext,
} from '../types.js'
import { runMergePreview } from './preview.js'

export async function mergePreflight(
  ctx: RuntimeContext,
  id: string,
  opts: { switchToBase?: boolean; restoreAfter?: boolean } = {},
): Promise<MergePreflight> {
  const task = needTask(ctx, id)
  return buildMergePreflight(ctx, task, opts)
}

/**
 * Collect everything that decides whether (and how) a merge can run. Read-only
 * except for an index refresh; never mutates branches or the worktree.
 */
export async function buildMergePreflight(
  ctx: RuntimeContext,
  task: WorktreeTask,
  opts: { switchToBase?: boolean; restoreAfter?: boolean; internal?: boolean },
): Promise<MergePreflight> {
  const repoPath = task.repoPath
  const blockers: MergeBlocker[] = []
  const blockingFiles: MergeBlockingFile[] = []
  const seen = new Set<string>()
  const push = (code: string, message: string): void => {
    if (seen.has(code)) return
    seen.add(code)
    blockers.push({ code, message })
  }

  const curBranch = await gitx.currentBranch(ctx.gitPath, repoPath)
  const headSha = await gitx.revParse(ctx.gitPath, repoPath, 'HEAD')
  const tipSha = await gitx.revParse(ctx.gitPath, repoPath, task.branch)
  const baseSha = task.baseBranch ? await gitx.revParse(ctx.gitPath, repoPath, task.baseBranch) : null
  const originalRef = { branch: curBranch, sha: headSha }
  const conflict: MergeConflictInfo = { applicable: false, conflict: false, conflictFiles: [], checked: false, supported: true }

  const done = (): MergePreflight => ({
    canMerge: blockers.length === 0,
    blockers,
    blockingFiles,
    originalRef,
    tipSha,
    baseSha,
    conflict,
  })

  if (task.cleanedAt) {
    push('cleaned', 'worktree 已清理，无法通过工作台合并')
    return done()
  }
  try {
    assertAgentIdle(ctx, task)
  } catch (e: any) {
    push(e && e.code ? String(e.code) : 'agent', (e && e.message) || 'Agent 正在运行')
  }
  if (!tipSha) {
    push('branch-missing', `任务分支不存在：${task.branch}`)
    return done()
  }
  if (!baseSha) {
    push('base-missing', `基线分支不存在：${task.baseBranch}`)
    return done()
  }

  let ahead = 0
  try {
    ahead = await gitx.countCommits(ctx.gitPath, repoPath, `${task.baseBranch}..${task.branch}`)
  } catch {
    ahead = 0
  }
  if (ahead === 0) push('nothing-ahead', '没有领先基线的提交，无需合并')

  const project = task.projectId ? ctx.store.getProject(task.projectId) : undefined
  const gate = project?.mergeGate || 'off'
  if (!task.mergedAt && (gate === 'criteria' || gate === 'both')) {
    const standard = normalizeCriteria(task.acceptanceCriteria)
    const marked = new Set(task.checkedCriteria || [])
    const missing = standard.filter((item) => !marked.has(item)).length
    if (missing > 0) push('criteria-incomplete', `还有 ${missing} 项验收标准未核对；请先在概览中逐项核对，或关闭该项目的合并门禁`)
  }
  if (!task.mergedAt && (gate === 'verify' || gate === 'both') && project?.verifyCommand?.trim()) {
    const lv = task.lastVerify
    if (!lv || lv.status !== 'ok') {
      push('verify-incomplete', '尚未通过项目验收命令；请先在概览中运行验收命令并通过后再合并')
    } else if (tipSha && lv.headSha !== tipSha) {
      push('verify-incomplete', '任务分支已有新提交，需要重新运行验收命令并通过后再合并')
    }
  }

  const wtDirty = await dirtySummary(ctx, task.worktreePath)
  if (wtDirty.count > 0) {
    push('worktree-dirty', `worktree 有 ${wtDirty.count} 处未提交改动（${wtDirty.shown}），这些改动不会被合并；请先让 Agent 提交`)
  }

  const prog = await gitx.inProgress(ctx.gitPath, repoPath)
  if (prog) push('in-progress', `主仓库有未完成的 ${prog} 操作，请先处理`)

  if (!opts.internal && ctx.gitOps.get(repoKey(repoPath))) push('repo-busy', '主仓库正在执行其他 Git 操作，请等待完成')

  if (headSha && baseSha) {
    const sw = await buildSwitchPreflight(ctx, repoPath, baseSha)
    for (const obstacle of sw.obstacles) blockingFiles.push({ path: obstacle.path, untracked: obstacle.kind === 'untracked' })
  }
  const repoDirtyCount = (await gitx.statusEntries(ctx.gitPath, repoPath, true)).length
  if (repoDirtyCount > 0) {
    if (blockingFiles.length > 0) {
      push('dirty-blocks-switch', `主仓库有 ${blockingFiles.length} 个改动会阻止切换，可先保存到 stash 后继续`)
    } else {
      push('repo-dirty', `主仓库有 ${repoDirtyCount} 处未提交改动，请先处理`)
    }
  }

  if (curBranch !== task.baseBranch) {
    if (!opts.switchToBase) {
      push('not-on-base', `主仓库当前在 ${curBranch || '(未知)'}，请先切到基线分支 ${task.baseBranch} 再合并`)
    } else {
      const baseHeld = (await gitx.worktreeList(ctx.gitPath, repoPath)).find(
        (entry) => entry.branch === task.baseBranch && repoKey(entry.path) !== repoKey(repoPath),
      )
      if (baseHeld) push('base-checked-out-elsewhere', `基线分支 ${task.baseBranch} 正被 worktree「${baseHeld.path}」检出，无法切换后合并`)
      const other = otherReviewingTask(ctx, task, curBranch, headSha)
      if (other) push('other-reviewing', `任务「${other.title}」正在验收，请先切回原分支再操作`)
    }
  }

  if (ahead > 0 && (opts.internal || !ctx.gitOps.get(repoKey(repoPath)))) {
    const pre = await runMergePreview(ctx, task, tipSha, baseSha)
    conflict.applicable = pre.applicable !== false
    conflict.conflict = !!pre.conflict
    conflict.conflictFiles = pre.conflictFiles || []
    conflict.checked = !!pre.checked
    conflict.supported = pre.supported !== false
    if (pre.checkedAt) conflict.checkedAt = pre.checkedAt
    if (pre.applicable !== false && pre.conflict) {
      const detail = (pre.conflictFiles || []).length ? `冲突文件：${(pre.conflictFiles || []).join('、')}。` : ''
      push('conflict', `无法自动合并：与 ${task.baseBranch} 存在冲突。${detail}`)
    } else if (pre.applicable !== false && pre.supported !== false && pre.checked === false) {
      push('precheck-unavailable', '无法完成合并前冲突预检，请重试或升级 Git')
    }
  }

  return done()
}
