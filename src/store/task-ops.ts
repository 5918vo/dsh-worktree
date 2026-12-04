import { randomUUID } from 'node:crypto'
import { BindLease, WorktreeTask } from '../models.js'
import { normalizeCriteria } from '../criteria.js'
import { normalizeDependencyIds, validateDependencyIds, type DependencyIssue } from '../task-deps.js'
import { NOTES_MAX_LENGTH, normalizePriority, normalizeTags, parseDueAt, parseEstimate, validateTags } from '../task-meta.js'
import { isWorkTiming, startWorkTimer, stopWorkTimer } from '../task-timer.js'
import {
  BindSessionResult,
  ClaimResult,
  CriterionResult,
  PinResult,
  TaskMetaFailureReason,
  TaskMetaPatch,
  TaskMetaResult,
  TimerResult,
} from './types.js'

function dependencyReason(issue: DependencyIssue): TaskMetaFailureReason {
  switch (issue) {
    case 'too-many': return 'deps-too-many'
    case 'self': return 'deps-self'
    case 'cross-project': return 'deps-cross-project'
    case 'cycle': return 'deps-cycle'
    default: return 'deps-missing'
  }
}

/**
 * Preserve session-binding fields owned by claim/bind/unbind when a caller
 * saves a stale task copy through `putTask`.
 */
export function preserveSessionOwnership(current: WorktreeTask | undefined, next: Record<string, any>): void {
  if (!current) return
  if (current.sessionId && !next.sessionId) next.sessionId = current.sessionId
  if (current.startOnBind === false && next.startOnBind !== false) next.startOnBind = false
  if (current.bindLease && !next.bindLease) next.bindLease = { ...current.bindLease }
  if (current.sessionOwner && !next.sessionOwner) next.sessionOwner = { ...current.sessionOwner }
}

export function applyClaimTask(
  tasks: Map<string, WorktreeTask>,
  taskId: string,
  owner: string,
  instanceId: string,
  ttlMs: number,
): { result: ClaimResult; dirty: boolean } {
  const client = String(owner || '').trim().slice(0, 120) || `pid-${process.pid}`
  const task = tasks.get(taskId)
  if (!task) return { result: { ok: false, conflict: 'missing' }, dirty: false }
  if (task.sessionId) return { result: { ok: false, conflict: 'task-bound', other: task }, dirty: false }
  const now = Date.now()
  const current = task.bindLease
  if (current && current.token && current.expiresAt > now) {
    if (current.owner !== client) return { result: { ok: false, conflict: 'lease-held', other: task }, dirty: false }
    current.instanceId = instanceId
    current.pid = process.pid
    current.at = now
    current.expiresAt = now + ttlMs
    task.updatedAt = now
    return { result: { ok: true, task, lease: { ...current } }, dirty: true }
  }
  const lease: BindLease = {
    token: randomUUID(),
    owner: client,
    instanceId,
    pid: process.pid,
    at: now,
    expiresAt: now + ttlMs,
  }
  task.bindLease = lease
  task.updatedAt = now
  return { result: { ok: true, task, lease: { ...lease } }, dirty: true }
}

export function applyReleaseBindLease(tasks: Map<string, WorktreeTask>, taskId: string, token: string): boolean {
  if (!token) return false
  const task = tasks.get(taskId)
  if (!task || !task.bindLease || task.bindLease.token !== token) return false
  delete task.bindLease
  task.updatedAt = Date.now()
  return true
}

export function applyBindSession(
  tasks: Map<string, WorktreeTask>,
  taskId: string,
  sessionId: string,
  instanceId: string,
  options?: { lease?: string },
): { result: BindSessionResult; dirty: boolean; shouldBeat: boolean } {
  const task = tasks.get(taskId)
  if (!task) return { result: { ok: false, conflict: 'missing' }, dirty: false, shouldBeat: false }
  const lease = String(options?.lease || '')
  if (task.sessionId === sessionId) {
    let dirty = false
    if (task.startOnBind !== false || task.bindLease) {
      task.startOnBind = false
      if (!task.bindLease || !lease || task.bindLease.token === lease) delete task.bindLease
      task.updatedAt = Date.now()
      dirty = true
    }
    return { result: { ok: true, task }, dirty, shouldBeat: false }
  }
  if (lease && task.bindLease && task.bindLease.token !== lease) {
    return { result: { ok: false, conflict: 'lease-lost', other: task }, dirty: false, shouldBeat: false }
  }
  const other = [...tasks.values()].find((t) => t.id !== taskId && t.sessionId === sessionId)
  if (other) return { result: { ok: false, conflict: 'session-taken', other }, dirty: false, shouldBeat: false }
  if (task.sessionId) return { result: { ok: false, conflict: 'task-bound', other: task }, dirty: false, shouldBeat: false }

  task.sessionId = sessionId
  task.startOnBind = false
  delete task.bindLease
  task.sessionOwner = { instanceId, pid: process.pid, at: Date.now() }
  task.updatedAt = Date.now()
  return { result: { ok: true, task }, dirty: true, shouldBeat: true }
}

export function applyCriterionCheck(
  tasks: Map<string, WorktreeTask>,
  taskId: string,
  text: string,
  checked: boolean,
): { result: CriterionResult; dirty: boolean } {
  const task = tasks.get(taskId)
  if (!task) return { result: { ok: false, reason: 'missing' }, dirty: false }
  const standard = normalizeCriteria(task.acceptanceCriteria)
  if (!standard.includes(text)) return { result: { ok: false, reason: 'unknown' }, dirty: false }
  const marked = new Set(task.checkedCriteria || [])
  if (checked) marked.add(text)
  else marked.delete(text)
  task.checkedCriteria = standard.filter((item) => marked.has(item))
  task.updatedAt = Date.now()
  return { result: { ok: true, task }, dirty: true }
}

export function applyTaskPin(
  tasks: Map<string, WorktreeTask>,
  taskId: string,
  pinned: boolean,
): { result: PinResult; dirty: boolean } {
  const task = tasks.get(taskId)
  if (!task) return { result: { ok: false, reason: 'missing' }, dirty: false }
  if (pinned) {
    if (!task.pinnedAt) task.pinnedAt = Date.now()
  } else {
    delete task.pinnedAt
  }
  task.updatedAt = Date.now()
  return { result: { ok: true, task }, dirty: true }
}

export function applyStartTimer(
  tasks: Map<string, WorktreeTask>,
  taskId: string,
  now: number,
): { result: TimerResult; dirty: boolean } {
  const task = tasks.get(taskId)
  if (!task) return { result: { ok: false, reason: 'missing' }, dirty: false }
  if (task.mergedAt || task.cleanedAt || task.archivedAt) return { result: { ok: false, reason: 'closed' }, dirty: false }
  if (isWorkTiming(task)) return { result: { ok: true, task }, dirty: false }
  const next = startWorkTimer(task, now)
  task.workMs = next.workMs
  task.workStartedAt = next.workStartedAt
  task.updatedAt = now
  return { result: { ok: true, task }, dirty: true }
}

export function applyStopTimer(
  tasks: Map<string, WorktreeTask>,
  taskId: string,
  now: number,
): { result: TimerResult; dirty: boolean } {
  const task = tasks.get(taskId)
  if (!task) return { result: { ok: false, reason: 'missing' }, dirty: false }
  if (!isWorkTiming(task)) return { result: { ok: true, task }, dirty: false }
  const next = stopWorkTimer(task, now)
  task.workMs = next.workMs
  delete task.workStartedAt
  task.updatedAt = now
  return { result: { ok: true, task }, dirty: true }
}

export function applyTaskMetaPatch(
  tasks: Map<string, WorktreeTask>,
  taskId: string,
  patch: TaskMetaPatch,
): { result: TaskMetaResult; dirty: boolean } {
  const task = tasks.get(taskId)
  if (!task) return { result: { ok: false, reason: 'missing' }, dirty: false }
  const has = (key: keyof TaskMetaPatch) =>
    Object.prototype.hasOwnProperty.call(patch, key) && patch[key] !== undefined

  const tags = has('tags') ? normalizeTags(patch.tags) : null
  if (tags) {
    const check = validateTags(tags)
    if (!check.ok) return { result: { ok: false, reason: check.error === 'too-many' ? 'tags-too-many' : 'tags-too-long' }, dirty: false }
  }
  const priority = has('priority') ? normalizePriority(patch.priority) : null
  if (has('priority') && !priority) return { result: { ok: false, reason: 'priority-invalid' }, dirty: false }
  const hasDue = has('dueAt')
  const due = hasDue ? parseDueAt(patch.dueAt) : null
  if (due && !due.ok) return { result: { ok: false, reason: 'due-invalid' }, dirty: false }
  const notes = has('notes') ? String(patch.notes == null ? '' : patch.notes).trim() : null
  if (notes !== null && notes.length > NOTES_MAX_LENGTH) return { result: { ok: false, reason: 'notes-too-long' }, dirty: false }
  const hasEstimate = has('estimate')
  const estimate = hasEstimate ? parseEstimate(patch.estimate) : null
  if (estimate && !estimate.ok) return { result: { ok: false, reason: 'estimate-invalid' }, dirty: false }
  const dependsOn = has('dependsOn') ? normalizeDependencyIds(patch.dependsOn) : null
  if (dependsOn && dependsOn.length) {
    const check = validateDependencyIds({
      taskId: task.id,
      projectId: task.projectId,
      repoPath: task.repoPath,
      ids: dependsOn,
      tasks: [...tasks.values()],
    })
    if (!check.ok) return { result: { ok: false, reason: dependencyReason(check.error) }, dirty: false }
  }
  if (!tags && !priority && !hasDue && notes === null && dependsOn === null && !hasEstimate) {
    return { result: { ok: true, task }, dirty: false }
  }

  if (tags) {
    if (tags.length) task.tags = tags
    else delete task.tags
  }
  if (priority) {
    if (priority === 'normal') delete task.priority
    else task.priority = priority
  }
  if (hasDue && due && due.ok) {
    if (due.value === null) delete task.dueAt
    else task.dueAt = due.value
  }
  if (hasEstimate && estimate && estimate.ok) {
    if (estimate.value === null) delete task.estimate
    else task.estimate = estimate.value
  }
  if (notes !== null) {
    if (notes) task.notes = notes
    else delete task.notes
  }
  if (dependsOn !== null) {
    if (dependsOn.length) task.dependsOn = dependsOn
    else delete task.dependsOn
  }
  task.updatedAt = Date.now()
  return { result: { ok: true, task }, dirty: true }
}

export function clearTaskSessionFields(task: WorktreeTask): void {
  task.sessionId = null
  task.startOnBind = false
  delete task.sessionOwner
  delete task.bindLease
  task.updatedAt = Date.now()
}
