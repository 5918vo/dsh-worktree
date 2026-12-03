import { closeSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { hostname } from 'node:os'
import { randomUUID } from 'node:crypto'
import { StoreError } from '../errors.js'
import { LockInfo } from './types.js'
import { describeError, pidAlive, sleepSync } from './io.js'

/** How long a `.store.lock` may sit before another process may take it over. */
export const LOCK_STALE_MS = 30_000
/** Hard cap on waiting for the lock; timing out fails instead of writing unlocked. */
export const LOCK_WAIT_MS = 2_000
/** An empty/partial lock file is only trusted for this long (crash mid-write). */
const LOCK_PARTIAL_MS = 2_000

function readLockInfo(file: string): LockInfo | null {
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'))
    return parsed && typeof parsed === 'object' ? (parsed as LockInfo) : null
  } catch {
    return null
  }
}

function staleByInfo(info: LockInfo | null, now = Date.now(), staleMs = LOCK_STALE_MS): boolean {
  if (!info || typeof info.token !== 'string') return false
  const at = Number(info.at) || 0
  if (at > 0 && now - at > staleMs) return true
  if (info.host === hostname() && Number.isInteger(info.pid) && !pidAlive(Number(info.pid))) return true
  return false
}

function describeLockOwner(info: LockInfo | null): string {
  if (!info || typeof info.pid !== 'number') return '未知进程'
  return `pid ${info.pid}`
}

/**
 * Cross-process advisory file lock with ownership tokens and atomic stale takeover.
 *
 * Acquisition either owns the lock (verified by token) or throws `StoreError` (503).
 */
export class StoreFileLock {
  constructor(
    private readonly dir: string,
    private readonly lockFile: string,
    private readonly waitMs: number,
    private readonly staleMs: number,
  ) {}

  run<T>(fn: () => T, onBeforeAcquire?: () => void): T {
    mkdirSync(this.dir, { recursive: true })
    onBeforeAcquire?.()
    const { fd, token } = this.acquire()
    try {
      return fn()
    } finally {
      this.release(fd, token)
    }
  }

  private acquire(): { fd: number; token: string } {
    const lock = this.lockFile
    const deadline = Date.now() + this.waitMs
    let delay = 1
    for (;;) {
      let fd: number | null = null
      try {
        fd = openSync(lock, 'wx')
      } catch (error: any) {
        if (error?.code !== 'EEXIST') {
          throw new StoreError(`任务台账锁无法创建：${lock}（${describeError(error)}）`, 'store-lock', 503)
        }
      }
      if (fd !== null) {
        const token = randomUUID()
        try {
          writeFileSync(fd, JSON.stringify({ pid: process.pid, host: hostname(), token, at: Date.now() }), 'utf8')
        } catch (error) {
          try {
            closeSync(fd)
          } catch {
            /* noop */
          }
          try {
            rmSync(lock, { force: true })
          } catch {
            /* noop */
          }
          throw new StoreError(`任务台账锁无法写入：${describeError(error)}`, 'store-lock', 503)
        }
        return { fd, token }
      }
      const info = readLockInfo(lock)
      // A live local owner can be stalled in synchronous disk I/O; its age is
      // not proof of abandonment. Never move its pathname out from under it.
      if (info?.host === hostname() && pidAlive(Number(info.pid)) && Number(info.at) > 0) {
        // wait for live local owner
      } else if (this.isStale(info)) {
        this.takeOverStale(lock)
        continue
      }
      if (Date.now() >= deadline) {
        throw new StoreError(
          `任务台账正被另一个 DSH 进程写入（${describeLockOwner(info)}），本次修改未执行，请稍后重试`,
          'store-lock',
          503,
        )
      }
      sleepSync(delay)
      delay = Math.min(25, delay * 2)
    }
  }

  private isStale(info: LockInfo | null): boolean {
    let age = 0
    try {
      age = Date.now() - statSync(this.lockFile).mtimeMs
    } catch {
      // Gone already: treat as free so the caller retries `openSync`.
      return true
    }
    if (staleByInfo(info, Date.now(), this.staleMs)) return true
    if (!info || typeof info.token !== 'string') return age > LOCK_PARTIAL_MS
    return false
  }

  /**
   * Move a stale lock aside and delete it. The rename is atomic, so exactly one
   * contender wins; the loser simply retries `openSync`.
   */
  private takeOverStale(lock: string): void {
    const aside = `${lock}.stale-${process.pid}-${randomUUID().slice(0, 8)}`
    try {
      renameSync(lock, aside)
    } catch {
      return
    }
    const info = readLockInfo(aside)
    if (staleByInfo(info, Date.now(), this.staleMs)) {
      try {
        rmSync(aside, { force: true })
      } catch {
        /* noop */
      }
      return
    }
    if (info && typeof info.token === 'string') {
      try {
        renameSync(aside, lock)
      } catch {
        /* the path is taken again; keep the aside copy as evidence */
      }
      return
    }
    try {
      rmSync(aside, { force: true })
    } catch {
      /* noop */
    }
  }

  /**
   * Release only our own lock. The token is checked twice: once before the
   * rename-aside and once on the moved file, so a writer that lost its lock to
   * a stale takeover can never delete the new owner's lock.
   */
  private release(fd: number, token: string): void {
    try {
      closeSync(fd)
    } catch {
      /* noop */
    }
    const lock = this.lockFile
    const info = readLockInfo(lock)
    if (!info || info.token !== token) return
    const aside = `${lock}.rel-${token}`
    try {
      renameSync(lock, aside)
    } catch {
      return
    }
    const moved = readLockInfo(aside)
    if (moved && moved.token === token) {
      try {
        rmSync(aside, { force: true })
      } catch {
        /* noop */
      }
      return
    }
    try {
      renameSync(aside, lock)
    } catch {
      /* noop */
    }
  }
}
