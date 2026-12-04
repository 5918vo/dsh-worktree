/**
 * Live Git snapshot aggregation and lifecycle status derivation.
 *
 * Performance architecture:
 * - Per-repo state (`isRepo`, `for-each-ref` of all local branches, main repo
 *   branch/HEAD/dirty/inProgress) is loaded ONCE per `repoPath` when passed a
 *   `RepoSnapshotCache` (used by `taskViews` / `projectViews`), eliminating
 *   redundant O(N) git spawns on the same repository.
 * - Cleaned tasks short-circuit without touching worktrees or ancestry.
 * - Active worktrees use combined `quickStatus` + `aheadLog` (2 spawns instead
 *   of 5).
 */

import { promises as fs } from 'node:fs'
import * as gitx from '../gitx.js'
import { TaskSnapshot, TaskStatus, WorktreeTask } from '../models.js'
import { repoKey, RuntimeContext } from './types.js'

export interface RepoSnapshotState {
  exists: boolean
  currentBranch: string | null
  headSha: string | null
  dirtyCount: number
  inProgress: 'merge' | 'rebase' | 'cherry-pick' | 'revert' | null
  branches: Map<string, gitx.BranchRefInfo>
}

export type RepoSnapshotCache = Map<string, Promise<RepoSnapshotState>>

/**
 * Bounded LRU cache for mathematically immutable Git DAG facts keyed by exact
 * commit SHAs (`(repoKey, shaA, shaB)`). Because Git commit objects are
 * content-addressed and immutable, these entries can never go stale.
 */
const MAX_IMMUTABLE_CACHE = 512
const ancestorCache = new Map<string, boolean>()
const aheadLogCache = new Map<string, { ahead: number; commits: Array<{ hash: string; subject: string }>; lastCommitAt: number | null }>()

function lruSet<V>(map: Map<string, V>, key: string, value: V): void {
  if (map.size >= MAX_IMMUTABLE_CACHE) {
    const oldest = map.keys().next().value
    if (oldest !== undefined) map.delete(oldest)
  }
  map.set(key, value)
}

async function cachedIsAncestor(
  gitPath: string,
  repoPath: string,
  branch: string,
  baseBranch: string,
  branchSha?: string,
  baseSha?: string,
): Promise<boolean> {
  if (branchSha && baseSha) {
    const key = `${repoKey(repoPath)}:${branchSha}:${baseSha}`
    const hit = ancestorCache.get(key)
    if (hit !== undefined) return hit
    const val = await gitx.isAncestor(gitPath, repoPath, branchSha, baseSha)
    lruSet(ancestorCache, key, val)
    return val
  }
  return gitx.isAncestor(gitPath, repoPath, branch, baseBranch)
}

async function cachedAheadLog(
  gitPath: string,
  repoPath: string,
  worktreePath: string,
  baseBranch: string,
  baseSha?: string,
  headSha?: string,
): Promise<{ ahead: number; commits: Array<{ hash: string; subject: string }>; lastCommitAt: number | null }> {
  if (baseSha && headSha) {
    if (baseSha === headSha) return { ahead: 0, commits: [], lastCommitAt: null }
    const key = `${repoKey(repoPath)}:${baseSha}..${headSha}`
    const hit = aheadLogCache.get(key)
    if (hit !== undefined) return hit
    const val = await gitx.aheadLog(gitPath, worktreePath, `${baseSha}..${headSha}`, 20)
    lruSet(aheadLogCache, key, val)
    return val
  }
  return gitx.aheadLog(gitPath, worktreePath, `${baseBranch}..HEAD`, 20)
}

export function createRepoSnapshotCache(): RepoSnapshotCache {
  return new Map()
}

function loadRepoState(ctx: RuntimeContext, repoPath: string, cache?: RepoSnapshotCache): Promise<RepoSnapshotState> {
  const key = repoKey(repoPath)
  const cached = cache?.get(key)
  if (cached) return cached
  const p = (async (): Promise<RepoSnapshotState> => {
    const exists = await gitx.isRepo(ctx.gitPath, repoPath)
    if (!exists) {
      return { exists: false, currentBranch: null, headSha: null, dirtyCount: 0, inProgress: null, branches: new Map() }
    }
    const [status, headSha, inProgress, branches] = await Promise.all([
      gitx.quickStatus(ctx.gitPath, repoPath, false),
      gitx.revParse(ctx.gitPath, repoPath, 'HEAD'),
      gitx.inProgress(ctx.gitPath, repoPath),
      gitx.listBranchRefs(ctx.gitPath, repoPath),
    ])
    return {
      exists: true,
      currentBranch: status.branch,
      headSha,
      dirtyCount: status.dirtyCount,
      inProgress,
      branches,
    }
  })()
  cache?.set(key, p)
  return p
}

/**
 * Git state is the source of truth; the record only carries metadata.
 * Precedence: cleaned → broken → merged → reviewing → developing/review/ready.
 */
export function statusOf(task: WorktreeTask, snap: TaskSnapshot): TaskStatus {
  if (task.cleanedAt) return 'cleaned'
  if (snap.error) return 'broken'
  if (snap.merged) return 'merged'
  // Detached acceptance: HEAD equals the recorded review sha. The legacy
  // branch check keeps old task rows (pre reviewSha) working.
  if (task.reviewSha && snap.repo.headSha === task.reviewSha) return 'reviewing'
  if (snap.repo.currentBranch && snap.repo.currentBranch === task.branch) return 'reviewing'
  if (snap.worktree.exists && (snap.worktree.ahead > 0 || snap.worktree.dirtyCount > 0)) return 'review'
  if (task.sessionId) return 'developing'
  return 'ready'
}

export async function computeSnapshot(
  ctx: RuntimeContext,
  task: WorktreeTask,
  repoCache?: RepoSnapshotCache,
): Promise<TaskSnapshot> {
  const snap: TaskSnapshot = {
    worktree: { exists: false, branch: null, dirtyCount: 0, ahead: 0, commits: [], lastCommitAt: null },
    repo: { exists: false, currentBranch: null, dirtyCount: 0 },
    branchExists: false,
    merged: false,
    status: 'broken',
  }
  try {
    const [repoState, wtStat] = await Promise.all([
      loadRepoState(ctx, task.repoPath, repoCache),
      task.cleanedAt
        ? Promise.resolve(false)
        : fs.stat(task.worktreePath).then((s) => s.isDirectory()).catch(() => false),
    ])

    snap.repo.exists = repoState.exists
    snap.repo.currentBranch = repoState.currentBranch
    snap.repo.headSha = repoState.headSha
    snap.repo.dirtyCount = repoState.dirtyCount
    snap.repo.inProgress = repoState.inProgress
    snap.worktree.exists = wtStat

    const branchRef = repoState.exists ? repoState.branches.get(task.branch) : undefined
    const baseRef = repoState.exists ? repoState.branches.get(task.baseBranch) : undefined
    snap.branchExists = !!branchRef

    if (repoState.exists && task.originalBranch) {
      snap.repo.originalBranchExists = repoState.branches.has(task.originalBranch)
    }

    // Cleaned tasks always have status 'cleaned'; skip expensive ancestry/worktree git calls.
    if (task.cleanedAt) {
      snap.merged = !!task.mergedAt
      snap.status = statusOf(task, snap)
      return snap
    }

    // Reviewing an older commit than the branch tip: surface how far behind.
    if (task.reviewSha && branchRef && branchRef.sha !== task.reviewSha) {
      snap.reviewBehind = await gitx.countCommits(ctx.gitPath, task.repoPath, `${task.reviewSha}..${task.branch}`)
    }

    // Merge detection (independent of main repo's currentBranch so detached-HEAD
    // review of one task never flips sibling merged tasks back to unmerged).
    if (repoState.exists && branchRef) {
      if (task.mergedAt && task.mergedBranchTip && branchRef.sha === task.mergedBranchTip) {
        // Exact tip recorded at merge time (covers both --no-ff and --squash merges
        // in O(1) without spawning git merge-base).
        snap.merged = true
      } else {
        const same = !!(baseRef && branchRef.sha === baseRef.sha)
        const anc = same ? true : await cachedIsAncestor(ctx.gitPath, task.repoPath, task.branch, task.baseBranch, branchRef.sha, baseRef?.sha)
        if (anc && !same) {
          if (task.mergedAt) {
            snap.merged = true
          } else {
            // A branch pointing at an older base commit is behind, not merged.
            snap.merged = branchRef.commitTime !== null && branchRef.commitTime * 1000 > (task.createdAt || 0)
          }
        } else if (!anc && task.mergedAt) {
          // Merged through the workbench, then newer commits landed on the branch.
          // Measure against mergedBranchTip when recorded (accurate for squash merges too).
          const range = task.mergedBranchTip
            ? `${task.mergedBranchTip}..${task.branch}`
            : `${task.baseBranch}..${task.branch}`
          const aheadAfterMerge = await gitx.countCommits(ctx.gitPath, task.repoPath, range)
          if (aheadAfterMerge > 0) {
            snap.merged = true
            snap.postMergeAhead = aheadAfterMerge
          } else if (task.mergedBranchTip) {
            snap.merged = true
          }
        }
      }
    }

    if (wtStat) {
      const wtStatus = await gitx.quickStatus(ctx.gitPath, task.worktreePath, true)
      const wtHeadSha = wtStatus.branch && wtStatus.branch === task.branch ? branchRef?.sha : undefined
      const wtLog = await cachedAheadLog(ctx.gitPath, task.repoPath, task.worktreePath, task.baseBranch, baseRef?.sha, wtHeadSha)
      snap.worktree.branch = wtStatus.branch
      snap.worktree.dirtyCount = wtStatus.dirtyCount
      snap.worktree.ahead = wtLog.ahead
      snap.worktree.commits = wtLog.commits
      snap.worktree.lastCommitAt = wtLog.lastCommitAt ?? (branchRef?.commitTime != null ? branchRef.commitTime * 1000 : null)
    }

    snap.status = statusOf(task, snap)
  } catch (error) {
    snap.status = 'broken'
    snap.error = error instanceof Error ? error.message : String(error)
  }
  return snap
}
