import { BindLease, TaskTemplate, WorktreeTask } from '../models.js'
import { StoreError } from '../errors.js'

export { StoreError }

/** One DSH process that shares this ledger, refreshed by a heartbeat file. */
export interface InstanceLease {
  instanceId: string
  pid: number
  host?: string
  startedAt?: number
  at?: number
  /**
   * Session ids this process currently has a *running* agent for.
   * Absent means "this build does not publish run state", which forces other
   * instances to answer 'unknown' instead of guessing 'idle'.
   */
  running?: string[]
}

/** Contents of `.store.lock`; the token proves ownership on release. */
export interface LockInfo {
  pid?: number
  host?: string
  token?: string
  at?: number
}

/** Outcome of claiming the exclusive right to bind a task session. */
export type ClaimResult =
  | { ok: true; task: WorktreeTask; lease: BindLease }
  | { ok: false; conflict: 'missing' | 'task-bound' | 'lease-held'; other?: WorktreeTask }

/** Outcome of an atomic session binding; callers translate conflicts into 409s. */
export type BindSessionResult =
  | { ok: true; task: WorktreeTask }
  | { ok: false; conflict: 'missing' | 'session-taken' | 'task-bound' | 'lease-lost'; other?: WorktreeTask }

/** Outcome of checking one acceptance criterion; callers map it to 404 / 400. */
export type CriterionResult =
  | { ok: true; task: WorktreeTask }
  | { ok: false; reason: 'missing' | 'unknown' }

/** Outcome of an atomic pin toggle; `missing` maps to 404. */
export type PinResult =
  | { ok: true; task: WorktreeTask }
  | { ok: false; reason: 'missing' }

/** Outcome of starting / stopping the work timer; callers map reasons to 404 / 400. */
export type TimerResult =
  | { ok: true; task: WorktreeTask }
  | { ok: false; reason: 'missing' | 'closed' }

/** Outcome of saving a template; `missing` maps to 404. */
export type TemplateResult =
  | { ok: true; item: TaskTemplate; templates: TaskTemplate[] }
  | { ok: false; reason: 'missing' }

/** Presentation fields updated together by the meta endpoint. */
export type TaskMetaPatch = {
  tags?: unknown
  priority?: unknown
  notes?: unknown
  dependsOn?: unknown
  dueAt?: unknown
  estimate?: unknown
}

export type TaskMetaFailureReason =
  | 'missing'
  | 'tags-too-many'
  | 'tags-too-long'
  | 'priority-invalid'
  | 'due-invalid'
  | 'estimate-invalid'
  | 'notes-too-long'
  | 'deps-too-many'
  | 'deps-self'
  | 'deps-missing'
  | 'deps-cross-project'
  | 'deps-cycle'

/** Outcome of an atomic metadata update; callers map reasons to 404 / 400. */
export type TaskMetaResult =
  | { ok: true; task: WorktreeTask }
  | { ok: false; reason: TaskMetaFailureReason }

export interface StoreOptions {
  /** How long a blocked mutation waits for `.store.lock` before failing. */
  lockWaitMs?: number
  /** How long a bind lease stays valid before another client may take it. */
  bindLeaseMs?: number
  /** Run the instance heartbeat (default true; tests may disable it). */
  heartbeat?: boolean
  /** Test-only stale threshold; production uses LOCK_STALE_MS. */
  lockStaleMs?: number
}
