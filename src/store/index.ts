import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { Project, TaskTemplate, WorktreeTask } from '../models.js'
import { normalizeCriteria } from '../criteria.js'
import { StoreError } from '../errors.js'
import { readJsonSync, snapshotRecordPatch, stateDir, syncRecordMap, writeJsonSync } from './io.js'
import { LOCK_STALE_MS, LOCK_WAIT_MS, StoreFileLock } from './lock.js'
import { InstanceRegistry } from './instances.js'
import { dedupeProjectsInMemory, migrateLegacyState } from './migration.js'
import {
  applyBindSession,
  applyClaimTask,
  applyCriterionCheck,
  applyReleaseBindLease,
  applyStartTimer,
  applyStopTimer,
  applyTaskMetaPatch,
  applyTaskPin,
  clearTaskSessionFields,
  preserveSessionOwnership,
} from './task-ops.js'
import {
  BindSessionResult,
  ClaimResult,
  CriterionResult,
  InstanceLease,
  PinResult,
  StoreOptions,
  TaskMetaPatch,
  TaskMetaResult,
  TemplateResult,
  TimerResult,
} from './types.js'

export * from './types.js'
export { stateDir } from './io.js'

const BIND_LEASE_MS = 60_000

/**
 * Durable multi-instance store for projects, task records, recent directories,
 * acceptance-criteria library, and task templates.
 *
 * Delegates file locking (`StoreFileLock`), peer heartbeats (`InstanceRegistry`),
 * atomic JSON I/O (`io.ts`), task mutations (`task-ops.ts`), and legacy migration
 * (`migration.ts`) to focused modules.
 */
export class Store {
  private readonly dir: string
  private readonly migrateLegacy: boolean
  private readonly bindLeaseMs: number
  private readonly lock: StoreFileLock
  private readonly instances: InstanceRegistry
  private readWarnings: string[] = []
  private projects = new Map<string, Project>()
  private tasks = new Map<string, WorktreeTask>()
  private recents: string[] = []
  private criteria: string[] = []
  private templates: TaskTemplate[] = []

  constructor(dir = stateDir(), options?: StoreOptions) {
    this.dir = dir
    this.migrateLegacy = dir === stateDir()
    const lockWaitMs = Math.max(50, Number(options?.lockWaitMs) || LOCK_WAIT_MS)
    const lockStaleMs = Math.max(50, Number(options?.lockStaleMs) || LOCK_STALE_MS)
    this.bindLeaseMs = Math.max(1_000, Number(options?.bindLeaseMs) || BIND_LEASE_MS)
    this.lock = new StoreFileLock(this.dir, this.file('.store.lock'), lockWaitMs, lockStaleMs)
    this.instances = new InstanceRegistry(this.file('instances'), options?.heartbeat !== false)
  }

  /** This process's identity in the shared ledger. */
  instance(): { instanceId: string; pid: number; host: string } {
    return this.instances.identity()
  }

  /** Ledger reads that fell back instead of failing (corrupt or unreadable file). */
  warnings(): string[] {
    return [...this.readWarnings]
  }

  private noteRead(file: string, detail: string): void {
    const line = `${file}: ${detail}`
    if (this.readWarnings.includes(line)) return
    this.readWarnings.push(line)
    if (this.readWarnings.length > 20) this.readWarnings.shift()
  }

  private file(name: string): string {
    return join(this.dir, name)
  }

  private read(file: string): any {
    return readJsonSync<any>(file, undefined, (target, detail) => {
      this.noteRead(target, detail)
      throw new StoreError(`任务台账读取失败，已阻止覆盖原数据：${target}（${detail}）`, 'store-read', 500)
    })
  }

  private refreshProjects(): void {
    const disk = (this.read(this.file('projects.json')) || {}) as Record<string, Project>
    this.projects = syncRecordMap(this.projects, disk)
  }

  private refreshTasks(): void {
    const disk = (this.read(this.file('tasks.json')) || {}) as Record<string, WorktreeTask>
    this.tasks = syncRecordMap(this.tasks, disk)
  }

  private refreshRecents(): void {
    const value = this.read(this.file('recents.json'))
    this.recents = Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
  }

  private refreshCriteria(): void {
    const value = this.read(this.file('acceptance-criteria.json'))
    this.criteria = Array.isArray(value)
      ? value.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
      : []
  }

  private refreshTemplates(): void {
    const value = this.read(this.file('templates.json'))
    if (!Array.isArray(value)) {
      this.templates = []
      return
    }
    this.templates = value
      .filter((item) => item && typeof item.id === 'string' && item.id && typeof item.name === 'string' && item.name.trim())
      .map((item) => ({
        id: String(item.id),
        name: String(item.name).trim(),
        title: String(item.title || ''),
        description: String(item.description || ''),
        criteria: normalizeCriteria(item.criteria),
        createdAt: Number(item.createdAt) || 0,
        ...(item.updatedAt ? { updatedAt: Number(item.updatedAt) } : {}),
      }))
  }

  private refreshAll(): void {
    this.refreshProjects()
    this.refreshTasks()
    this.refreshRecents()
    this.refreshCriteria()
    this.refreshTemplates()
  }

  private saveProjects(): void {
    writeJsonSync(this.file('projects.json'), Object.fromEntries(this.projects))
  }

  private saveTasks(): void {
    writeJsonSync(this.file('tasks.json'), Object.fromEntries(this.tasks))
  }

  private saveRecents(): void {
    writeJsonSync(this.file('recents.json'), this.recents)
  }

  private saveCriteria(): void {
    writeJsonSync(this.file('acceptance-criteria.json'), this.criteria)
  }

  private saveTemplates(): void {
    writeJsonSync(this.file('templates.json'), this.templates)
  }

  private saveAll(): void {
    this.saveProjects()
    this.saveTasks()
    this.saveRecents()
    this.saveCriteria()
    this.saveTemplates()
  }

  private withLock<T>(fn: () => T): T {
    return this.lock.run(fn, () => this.instances.beat())
  }

  // ---- instance heartbeats ----

  beat(force = false): void {
    this.instances.beat(force)
  }

  listLiveInstances(): InstanceLease[] {
    return this.instances.listLiveInstances()
  }

  hasOtherLiveInstance(): boolean {
    return this.instances.hasOtherLiveInstance()
  }

  setRunningSessionsProvider(provider: () => readonly string[]): void {
    this.instances.setRunningSessionsProvider(provider)
  }

  publishRunning(sessionId: string): void {
    this.instances.publishRunning(sessionId)
  }

  lookupSessionRun(sessionId: string): 'running' | 'idle' | 'unknown' {
    return this.instances.lookupSessionRun(sessionId)
  }

  isInstanceLive(instanceId: string): boolean {
    return this.instances.isInstanceLive(instanceId)
  }

  // ---- lifecycle ----

  async load(): Promise<void> {
    this.refreshAll()
    this.instances.start()
    if (!this.migrateLegacy) return
    const marker = this.file('.migrated-v2')
    this.withLock(() => {
      if (!existsSync(marker)) {
        const migrated = migrateLegacyState(this.dir, this.projects, this.tasks, this.recents)
        if (migrated.changed) {
          this.recents = migrated.recents
          this.saveAll()
        }
        try {
          writeFileSync(marker, new Date().toISOString(), { encoding: 'utf8' })
        } catch {
          /* retry on the next boot */
        }
      }
      if (dedupeProjectsInMemory(this.projects, this.tasks)) {
        this.saveProjects()
        this.saveTasks()
      }
    })
  }

  directory(): string {
    return this.dir
  }

  // ---- projects ----

  listProjects(): Project[] {
    this.refreshProjects()
    return [...this.projects.values()].sort((a, b) => a.name.localeCompare(b.name))
  }

  getProject(id: string): Project | undefined {
    this.refreshProjects()
    return this.projects.get(id)
  }

  findProjectByRepo(repoPath: string): Project | undefined {
    this.refreshProjects()
    const norm = repoPath.replace(/[\\/]+$/, '').toLowerCase()
    return [...this.projects.values()].find((p) => p.repoPath.replace(/[\\/]+$/, '').toLowerCase() === norm)
  }

  putProject(project: Project): void {
    const { next, cleared } = snapshotRecordPatch(project)
    this.withLock(() => {
      this.refreshProjects()
      for (const key of cleared) delete (project as any)[key]
      Object.assign(project, next)
      this.projects.set(project.id, project)
      this.saveProjects()
    })
  }

  deleteProject(id: string): boolean {
    return this.withLock(() => {
      this.refreshProjects()
      const ok = this.projects.delete(id)
      if (ok) this.saveProjects()
      return ok
    })
  }

  // ---- tasks ----

  listTasks(): WorktreeTask[] {
    this.refreshTasks()
    return [...this.tasks.values()].sort((a, b) => b.createdAt - a.createdAt)
  }

  listTasksOfProject(projectId: string): WorktreeTask[] {
    return this.listTasks().filter((t) => t.projectId === projectId)
  }

  getTask(id: string): WorktreeTask | undefined {
    this.refreshTasks()
    return this.tasks.get(id)
  }

  putTask(task: WorktreeTask): void {
    task.updatedAt = Date.now()
    const { next, cleared } = snapshotRecordPatch(task)
    this.withLock(() => {
      this.refreshTasks()
      preserveSessionOwnership(this.tasks.get(task.id), next)
      for (const key of cleared) delete (task as any)[key]
      Object.assign(task, next)
      this.tasks.set(task.id, task)
      this.saveTasks()
    })
  }

  /**
   * Atomically update a task under the cross-process ledger lock without
   * clobbering concurrent mutations to unrelated fields.
   */
  patchTask(taskId: string, mutate: (task: WorktreeTask) => void): WorktreeTask | undefined {
    return this.withLock(() => {
      this.refreshTasks()
      const current = this.tasks.get(taskId)
      if (!current) return undefined
      mutate(current)
      current.updatedAt = Date.now()
      this.tasks.set(taskId, current)
      this.saveTasks()
      return current
    })
  }

  claimTask(taskId: string, owner: string, ttlMs = this.bindLeaseMs): ClaimResult {
    return this.withLock(() => {
      this.refreshTasks()
      const { result, dirty } = applyClaimTask(this.tasks, taskId, owner, this.instances.instanceId, ttlMs)
      if (dirty) this.saveTasks()
      return result
    })
  }

  releaseBindLease(taskId: string, token: string): boolean {
    if (!token) return false
    return this.withLock(() => {
      this.refreshTasks()
      const ok = applyReleaseBindLease(this.tasks, taskId, token)
      if (ok) this.saveTasks()
      return ok
    })
  }

  bindSession(taskId: string, sessionId: string, options?: { lease?: string }): BindSessionResult {
    return this.withLock(() => {
      this.refreshTasks()
      const { result, dirty, shouldBeat } = applyBindSession(this.tasks, taskId, sessionId, this.instances.instanceId, options)
      if (dirty) this.saveTasks()
      if (shouldBeat) this.instances.beat(true)
      return result
    })
  }

  setCriterionChecked(taskId: string, text: string, checked: boolean): CriterionResult {
    return this.withLock(() => {
      this.refreshTasks()
      const { result, dirty } = applyCriterionCheck(this.tasks, taskId, text, checked)
      if (dirty) this.saveTasks()
      return result
    })
  }

  setTaskPinned(taskId: string, pinned: boolean): PinResult {
    return this.withLock(() => {
      this.refreshTasks()
      const { result, dirty } = applyTaskPin(this.tasks, taskId, pinned)
      if (dirty) this.saveTasks()
      return result
    })
  }

  startTaskTimer(taskId: string, now: number = Date.now()): TimerResult {
    return this.withLock(() => {
      this.refreshTasks()
      const { result, dirty } = applyStartTimer(this.tasks, taskId, now)
      if (dirty) this.saveTasks()
      return result
    })
  }

  stopTaskTimer(taskId: string, now: number = Date.now()): TimerResult {
    return this.withLock(() => {
      this.refreshTasks()
      const { result, dirty } = applyStopTimer(this.tasks, taskId, now)
      if (dirty) this.saveTasks()
      return result
    })
  }

  updateTaskMeta(taskId: string, patch: TaskMetaPatch): TaskMetaResult {
    return this.withLock(() => {
      this.refreshTasks()
      const { result, dirty } = applyTaskMetaPatch(this.tasks, taskId, patch)
      if (dirty) this.saveTasks()
      return result
    })
  }

  unbindSession(sessionId: string): WorktreeTask | null {
    return this.withLock(() => {
      this.refreshTasks()
      const task = [...this.tasks.values()].find((t) => t.sessionId === sessionId)
      if (!task) return null
      clearTaskSessionFields(task)
      this.saveTasks()
      this.instances.beat(true)
      return task
    })
  }

  clearSessionBinding(taskId: string): WorktreeTask | null {
    return this.withLock(() => {
      this.refreshTasks()
      const task = this.tasks.get(taskId)
      if (!task) return null
      clearTaskSessionFields(task)
      this.saveTasks()
      this.instances.beat(true)
      return task
    })
  }

  deleteTask(id: string): boolean {
    return this.withLock(() => {
      this.refreshTasks()
      const ok = this.tasks.delete(id)
      if (ok) this.saveTasks()
      return ok
    })
  }

  // ---- recents ----

  listRecents(): string[] {
    this.refreshRecents()
    return [...this.recents]
  }

  addRecent(dir: string): void {
    this.withLock(() => {
      this.refreshRecents()
      const norm = dir.replace(/[\\/]+$/, '')
      this.recents = [norm, ...this.recents.filter((d) => d !== norm)].slice(0, 10)
      this.saveRecents()
    })
  }

  clearRecents(): void {
    this.withLock(() => {
      this.refreshRecents()
      this.recents = []
      this.saveRecents()
    })
  }

  // ---- global acceptance-criteria library ----

  listCriteria(): string[] {
    this.refreshCriteria()
    return [...this.criteria]
  }

  addCriteria(values: string[]): string[] {
    const incoming = values.map((v) => String(v || '').trim()).filter(Boolean)
    if (!incoming.length) return this.listCriteria()
    return this.withLock(() => {
      this.refreshCriteria()
      for (const text of incoming) if (!this.criteria.includes(text)) this.criteria.push(text)
      this.saveCriteria()
      return [...this.criteria]
    })
  }

  removeCriterion(text: string): string[] {
    return this.withLock(() => {
      this.refreshCriteria()
      const next = this.criteria.filter((item) => item !== text)
      if (next.length !== this.criteria.length) {
        this.criteria = next
        this.saveCriteria()
      }
      return [...this.criteria]
    })
  }

  setCriteria(values: string[]): string[] {
    const out: string[] = []
    const seen = new Set<string>()
    for (const value of Array.isArray(values) ? values : []) {
      const text = String(value == null ? '' : value).trim()
      if (!text || seen.has(text)) continue
      seen.add(text)
      out.push(text)
    }
    return this.withLock(() => {
      this.criteria = out
      this.saveCriteria()
      return [...this.criteria]
    })
  }

  // ---- templates ----

  listTemplates(): TaskTemplate[] {
    this.refreshTemplates()
    return [...this.templates].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  }

  saveTemplate(input: { id?: string; name: string; title?: string; description?: string; criteria?: string[] }): TemplateResult {
    const name = String((input && input.name) || '').trim()
    return this.withLock(() => {
      this.refreshTemplates()
      const id = String((input && input.id) || '').trim()
      const title = String((input && input.title) || '')
      const description = String((input && input.description) || '')
      const criteria = normalizeCriteria(input && input.criteria)
      const now = Date.now()
      let item: TaskTemplate | undefined
      if (id) {
        item = this.templates.find((t) => t.id === id)
        if (!item) return { ok: false, reason: 'missing' }
        item.name = name
        item.title = title
        item.description = description
        item.criteria = criteria
        item.updatedAt = now
      } else {
        item = { id: randomUUID(), name, title, description, criteria, createdAt: now }
        this.templates.push(item)
      }
      this.saveTemplates()
      const templates = [...this.templates].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      return { ok: true, item, templates }
    })
  }

  deleteTemplate(id: string): TaskTemplate[] {
    return this.withLock(() => {
      this.refreshTemplates()
      this.templates = this.templates.filter((t) => t.id !== id)
      this.saveTemplates()
      return [...this.templates].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    })
  }

  async flush(): Promise<void> {
    this.refreshAll()
  }

  dispose(): void {
    this.instances.stop()
    try {
      this.refreshAll()
    } catch {
      /* shutdown must never throw */
    }
  }
}
