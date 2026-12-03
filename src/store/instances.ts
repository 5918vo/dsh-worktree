import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { hostname } from 'node:os'
import { randomUUID } from 'node:crypto'
import { InstanceLease } from './types.js'
import { pidAlive, readJsonSync } from './io.js'

const INSTANCE_BEAT_MS = 3_000
const INSTANCE_STALE_MS = 30_000
/** A peer heartbeat older than this cannot be trusted to list every running session. */
const INSTANCE_FRESH_MS = 10_000

/**
 * Process-keyed heartbeat and running-session registry shared across DSH windows.
 */
export class InstanceRegistry {
  readonly instanceId = randomUUID()
  private readonly startedAt = Date.now()
  private beatTimer: ReturnType<typeof setInterval> | null = null
  private inBeat = false
  private runningProvider: () => readonly string[] = () => []
  private readonly runHints = new Set<string>()
  private lastBeatAt = 0

  constructor(
    private readonly instancesDir: string,
    private readonly heartbeatEnabled: boolean,
  ) {}

  identity(): { instanceId: string; pid: number; host: string } {
    return { instanceId: this.instanceId, pid: process.pid, host: hostname() }
  }

  private instanceFile(): string {
    return join(this.instancesDir, `${this.instanceId}.json`)
  }

  setRunningSessionsProvider(provider: () => readonly string[]): void {
    if (typeof provider !== 'function') return
    this.runningProvider = provider
  }

  publishRunning(sessionId: string): void {
    if (!sessionId) return
    this.runHints.add(sessionId)
    this.beat(true)
  }

  beat(force = false): void {
    const now = Date.now()
    // The provider can consult the ledger. Do not re-enter a lock wait from its
    // read path; retain the last successful run list until a complete beat.
    if (this.inBeat || (!force && now - this.lastBeatAt < INSTANCE_BEAT_MS)) return
    this.inBeat = true
    try {
      mkdirSync(this.instancesDir, { recursive: true })
      const running = [...new Set([...this.runningProvider(), ...this.runHints])]
      const lease: InstanceLease = {
        instanceId: this.instanceId,
        pid: process.pid,
        host: hostname(),
        startedAt: this.startedAt,
        at: now,
        running,
      }
      writeFileSync(this.instanceFile(), JSON.stringify(lease, null, 2), { encoding: 'utf8', mode: 0o600 })
      this.lastBeatAt = now
      this.runHints.clear()
    } catch {
      // Liveness is advisory: a missed beat must not fail a ledger write.
    } finally {
      this.inBeat = false
    }
  }

  listLiveInstances(): InstanceLease[] {
    const live: InstanceLease[] = []
    const now = Date.now()
    let names: string[] = []
    try {
      names = readdirSync(this.instancesDir)
    } catch {
      names = []
    }
    for (const name of names) {
      if (!name.endsWith('.json')) continue
      const file = join(this.instancesDir, name)
      const info = readJsonSync<InstanceLease | null>(file, null)
      if (!info || typeof info.instanceId !== 'string') continue
      const sameHost = !info.host || info.host === hostname()
      const at = Number(info.at) || 0
      const alive = now - at <= INSTANCE_STALE_MS && (!sameHost || pidAlive(Number(info.pid)))
      if (alive) {
        live.push(info)
        continue
      }
      if (info.instanceId !== this.instanceId) {
        try {
          rmSync(file, { force: true })
        } catch {
          /* another process may be pruning it too */
        }
      }
    }
    if (!live.some((item) => item.instanceId === this.instanceId)) {
      live.push({ instanceId: this.instanceId, pid: process.pid, host: hostname(), startedAt: this.startedAt, at: now })
    }
    return live
  }

  hasOtherLiveInstance(): boolean {
    return this.listLiveInstances().some((item) => item.instanceId !== this.instanceId)
  }

  lookupSessionRun(sessionId: string): 'running' | 'idle' | 'unknown' {
    const peers = this.listLiveInstances().filter((item) => item.instanceId !== this.instanceId)
    if (peers.some((item) => Array.isArray(item.running) && item.running.includes(sessionId))) return 'running'
    if (!peers.length) return 'idle'
    const now = Date.now()
    const answerable = peers.every(
      (item) => Array.isArray(item.running) && now - (Number(item.at) || 0) <= INSTANCE_FRESH_MS,
    )
    return answerable ? 'idle' : 'unknown'
  }

  isInstanceLive(instanceId: string): boolean {
    if (!instanceId) return false
    if (instanceId === this.instanceId) return true
    return this.listLiveInstances().some((item) => item.instanceId === instanceId)
  }

  start(): void {
    if (!this.heartbeatEnabled || this.beatTimer) return
    this.beat(true)
    const timer = setInterval(() => this.beat(true), INSTANCE_BEAT_MS)
    if (typeof timer.unref === 'function') timer.unref()
    this.beatTimer = timer
  }

  stop(): void {
    if (!this.beatTimer) return
    clearInterval(this.beatTimer)
    this.beatTimer = null
    try {
      rmSync(this.instanceFile(), { force: true })
    } catch {
      /* a leftover heartbeat expires on its own */
    }
  }
}
