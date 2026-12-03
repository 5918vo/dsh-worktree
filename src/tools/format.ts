import { Json } from '../types.js'
import { ProjectView, TaskView } from '../models.js'

export function toolOutputDef(): {
  schema: Record<string, unknown>
  render: (a: unknown, v: Json) => Array<{ type: 'text'; text: string }>
} {
  return {
    schema: { type: 'object', additionalProperties: true },
    render(_args: unknown, value: Json) {
      let text: string
      try {
        text = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
      } catch {
        text = String(value)
      }
      if (text.length > 12000) text = text.slice(0, 12000) + '…[truncated]'
      return [{ type: 'text', text }]
    },
  }
}

export function cleanJson(value: unknown): Json {
  try {
    return JSON.parse(JSON.stringify(value)) as Json
  } catch {
    return { error: 'unserializable result' }
  }
}

export function formatTaskBrief(v: TaskView) {
  return {
    id: v.task.id,
    title: v.task.title,
    repoPath: v.task.repoPath,
    baseBranch: v.task.baseBranch,
    branch: v.task.branch,
    worktreePath: v.task.worktreePath,
    sessionId: v.task.sessionId,
    parentId: v.task.parentId || null,
    tags: Array.isArray(v.task.tags) ? v.task.tags : [],
    priority: v.task.priority || 'normal',
    notes: v.task.notes || '',
    dependsOn: Array.isArray(v.task.dependsOn) ? v.task.dependsOn : [],
    dueAt: Number(v.task.dueAt) || 0,
    estimate: Number(v.task.estimate) || 0,
    workMs: Number(v.task.workMs) || 0,
    workStartedAt: Number(v.task.workStartedAt) || 0,
    acceptanceCriteria: Array.isArray(v.task.acceptanceCriteria) ? v.task.acceptanceCriteria : [],
    status: v.snapshot.status,
    ahead: v.snapshot.worktree.ahead,
    dirtyWorktree: v.snapshot.worktree.dirtyCount,
    mainRepoBranch: v.snapshot.repo.currentBranch,
    postMergeAhead: v.snapshot.postMergeAhead || 0,
  }
}

export function formatProjectBrief(v: ProjectView) {
  return {
    id: v.project.id,
    name: v.project.name,
    repoPath: v.project.repoPath,
    baseBranch: v.project.baseBranch,
    tasks: v.stats.tasks,
    byStatus: v.stats.byStatus,
  }
}
