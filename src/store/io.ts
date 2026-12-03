import { copyFileSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { homedir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { StoreError } from '../errors.js'

const WRITE_RETRIES = 5
const WRITE_RETRY_MS = 10

const quarantined = new Set<string>()

/**
 * One global task store for every DSH process on this machine.
 *
 * Deliberately independent of the DSH profile and the web port: a task
 * published from `dsh web --port 3080` must be visible from `--port 3090`.
 */
export function stateDir(): string {
  return join(homedir(), '.dsh', 'worktree-tasks')
}

export function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function isMissing(error: unknown): boolean {
  return !!error && typeof error === 'object' && (error as any).code === 'ENOENT'
}

/**
 * Blocking sleep that parks the thread instead of spinning on the clock.
 *
 * The store keeps a synchronous public API (the host calls it from sync paths),
 * so waiting for the cross-process lock cannot be awaited; `Atomics.wait` keeps
 * the wait bounded and CPU-free.
 */
export function sleepSync(ms: number): void {
  if (!(ms > 0)) return
  const view = new Int32Array(new SharedArrayBuffer(4))
  Atomics.wait(view, 0, 0, ms)
}

export function pidAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) return false
  if (pid === process.pid) return true
  try {
    process.kill(pid, 0)
    return true
  } catch (error: any) {
    // EPERM: the process exists but belongs to another user.
    return error && error.code === 'EPERM'
  }
}

export function readJsonSync<T>(file: string, fallback: T, onCorrupt?: (file: string, detail: string) => void): T {
  let raw: string
  try {
    raw = readFileSync(file, 'utf8')
  } catch (error) {
    if (!isMissing(error)) onCorrupt?.(file, describeError(error))
    return fallback
  }
  try {
    return JSON.parse(raw) as T
  } catch (error) {
    // Keep the broken bytes next to the original before the next save replaces
    // them: a corrupt ledger must leave evidence instead of vanishing. Once per
    // process and file — a refresh loop must not litter the directory.
    if (!quarantined.has(file)) {
      quarantined.add(file)
      try {
        copyFileSync(file, `${file}.corrupt-${Date.now()}`)
      } catch {
        /* best effort only */
      }
    }
    onCorrupt?.(file, describeError(error))
    return fallback
  }
}

/**
 * Write JSON atomically: a unique temp file, then rename over the target.
 * Failures throw `StoreError`, which the HTTP and tool layers turn into 5xx.
 */
export function writeJsonSync(file: string, value: unknown): void {
  mkdirSync(dirname(file), { recursive: true })
  const text = JSON.stringify(value, null, 2)
  const tmp = `${file}.${process.pid}.${randomUUID().slice(0, 8)}.tmp`
  let failure: unknown = null
  try {
    writeFileSync(tmp, text, { encoding: 'utf8', mode: 0o600 })
  } catch (error) {
    failure = error
  }
  if (failure === null) {
    for (let attempt = 0; attempt < WRITE_RETRIES; attempt += 1) {
      try {
        renameSync(tmp, file)
        return
      } catch (error) {
        failure = error
        // Windows can briefly hold the destination open (virus scanner, indexer).
        if (attempt < WRITE_RETRIES - 1) sleepSync(WRITE_RETRY_MS)
      }
    }
  }
  try {
    rmSync(tmp, { force: true })
  } catch {
    /* a leftover temp file is harmless; the next save uses a new name */
  }
  throw new StoreError(`任务台账写入失败：${file}（${describeError(failure)}）`, 'store-write', 500)
}

/**
 * Reconcile an in-memory map against a fresh disk record while preserving object
 * identity for existing entries and deleting keys removed on disk.
 */
export function syncRecordMap<T extends Record<string, any>>(
  currentMap: Map<string, T>,
  disk: Record<string, T>,
): Map<string, T> {
  const next = new Map<string, T>()
  for (const [id, record] of Object.entries(disk)) {
    const existing = currentMap.get(id)
    if (existing) {
      for (const key of Object.keys(existing)) {
        if (!(key in record)) delete (existing as any)[key]
      }
      Object.assign(existing, record)
      next.set(id, existing)
    } else {
      next.set(id, record)
    }
  }
  return next
}

/**
 * Snapshot a caller-mutated record before entering a lock: returns the defined
 * fields to copy and the list of keys explicitly set to `undefined` so they can
 * be removed even if a disk refresh rehydrates them.
 */
export function snapshotRecordPatch<T extends Record<string, any>>(record: T): { next: Record<string, any>; cleared: string[] } {
  const next: Record<string, any> = { ...record }
  const cleared: string[] = []
  for (const key of Object.keys(next)) {
    if (next[key] !== undefined) continue
    cleared.push(key)
    delete next[key]
  }
  return { next, cleared }
}
