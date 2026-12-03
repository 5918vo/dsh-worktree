import * as gitx from '../../gitx.js'
import { MergePreview, WorktreeTask } from '../../models.js'
import { needTask, repoKey, RuntimeContext } from '../types.js'

function emptyPreview(task: WorktreeTask, tip: string | null, baseSha: string | null): MergePreview {
  return {
    applicable: false,
    branch: task.branch,
    baseBranch: task.baseBranch,
    expectedTip: tip,
    expectedBase: baseSha,
    baseAhead: 0,
    overlapFiles: [],
    conflictFiles: [],
    conflict: false,
    checked: false,
    supported: true,
  }
}

/**
 * Preview whether the task branch can merge into its base. This is a dry run:
 * it never touches either working tree and does not decide the task status.
 */
export async function mergePreview(ctx: RuntimeContext, id: string, opts: { force?: boolean } = {}): Promise<MergePreview> {
  const task = needTask(ctx, id)
  const tip = await gitx.revParse(ctx.gitPath, task.repoPath, task.branch)
  const baseSha = task.baseBranch ? await gitx.revParse(ctx.gitPath, task.repoPath, task.baseBranch) : null
  const empty = emptyPreview(task, tip, baseSha)

  if (task.cleanedAt) return { ...empty, reason: 'cleaned' }
  if (!(await gitx.branchExists(ctx.gitPath, task.repoPath, task.branch))) {
    return { ...empty, reason: 'branch-missing' }
  }
  const cached = ctx.previewCache.get(task.id)
  if (!opts.force && cached && cached.tip === tip && cached.base === baseSha) {
    return { ...cached.result, cached: true }
  }
  if (ctx.gitOps.get(repoKey(task.repoPath))) {
    if (cached) return { ...cached.result, cached: true }
    return { ...empty, reason: 'busy' }
  }
  return runMergePreview(ctx, task, tip, baseSha)
}

/**
 * Run the merge dry-run and cache it by (task, tip, base). Split out from
 * `mergePreview` so the merge path can recompute while it holds the repo lock.
 */
export async function runMergePreview(
  ctx: RuntimeContext,
  task: WorktreeTask,
  tip: string | null,
  baseSha: string | null,
): Promise<MergePreview> {
  const base = emptyPreview(task, tip, baseSha)
  const remember = (r: MergePreview): MergePreview => {
    const checkedAt = Date.now()
    const out: MergePreview = { ...r, checkedAt, cached: false }
    ctx.previewCache.set(task.id, { tip, base: baseSha, at: checkedAt, result: out })
    return out
  }

  const mergeBase = await gitx.mergeBase(ctx.gitPath, task.repoPath, task.baseBranch, task.branch)
  if (!mergeBase) return remember({ ...base, applicable: true, reason: 'no-merge-base' })

  const [baseAhead, baseFiles, taskFiles] = await Promise.all([
    gitx.countCommits(ctx.gitPath, task.repoPath, `${mergeBase}..${task.baseBranch}`),
    gitx.diffNameOnly(ctx.gitPath, task.repoPath, mergeBase, task.baseBranch),
    gitx.diffNameOnly(ctx.gitPath, task.repoPath, mergeBase, task.branch),
  ])
  const taskSet = new Set(taskFiles)
  const overlapFiles = baseFiles.filter((file) => taskSet.has(file))

  const preview: MergePreview = {
    ...base,
    applicable: true,
    baseAhead,
    overlapFiles,
    checked: false,
  }
  if (baseAhead === 0) {
    preview.checked = true
    return remember(preview)
  }

  const check = await gitx.mergeTreeCheck(ctx.gitPath, task.repoPath, task.baseBranch, task.branch)
  preview.supported = check.supported
  preview.checked = check.supported && !check.error
  preview.conflict = check.conflict
  preview.conflictFiles = check.files
  if (check.error) preview.error = check.error
  return remember(preview)
}
