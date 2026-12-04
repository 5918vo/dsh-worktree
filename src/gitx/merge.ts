/**
 * Merge execution, abort, and dry-run merge-tree conflict checks.
 */

import { execFile } from 'node:child_process'
import { GIT_ENV, GIT_OP_TIMEOUT_MS, run, tryRun } from './exec.js'
import { revParse } from './history.js'

/** Commit subject for a task merge; `--no-edit` used to leave only the sha. */
export function mergeCommitMessage(task: { id: string; title?: string | null }): string {
  const short = String(task.id || '').slice(0, 8) || 'unknown'
  const title = String(task.title || '').trim()
  return title ? `Merge task ${short}: ${title}` : `Merge task ${short}`
}

export async function mergeNoFF(gitPath: string, repoDir: string, branch: string, timeoutMs = GIT_OP_TIMEOUT_MS, message?: string): Promise<void> {
  const args = ['merge', '--no-ff']
  if (message) args.push('-m', message)
  else args.push('--no-edit')
  try {
    await run(gitPath, repoDir, args.concat(branch), timeoutMs)
  } catch (error) {
    // Undo a conflicted merge so the repo is not left mid-merge.
    await tryRun(gitPath, repoDir, ['merge', '--abort'])
    throw error
  }
}

/** Squash-merge a branch into the current branch as a single commit. */
export async function mergeSquash(gitPath: string, repoDir: string, branch: string, message: string, timeoutMs = GIT_OP_TIMEOUT_MS): Promise<void> {
  try {
    await run(gitPath, repoDir, ['merge', '--squash', branch], timeoutMs)
    await run(gitPath, repoDir, ['commit', '-m', message], timeoutMs)
  } catch (error) {
    await tryRun(gitPath, repoDir, ['reset', '--hard', 'HEAD'])
    throw error
  }
}

/** Fast-forward merge only; fails cleanly without touching working tree if diverged. */
export async function mergeFFOnly(gitPath: string, repoDir: string, branch: string, timeoutMs = GIT_OP_TIMEOUT_MS): Promise<void> {
  await run(gitPath, repoDir, ['merge', '--ff-only', branch], timeoutMs)
}

/**
 * Sync the base branch directly into a task worktree (merge or rebase).
 * If a conflict occurs, automatically aborts so the worktree stays clean and
 * returns the list of conflicting files for Agent handoff.
 */
export async function syncBaseIntoWorktree(
  gitPath: string,
  worktreeDir: string,
  baseBranch: string,
  mode: 'merge' | 'rebase' = 'merge',
  timeoutMs = GIT_OP_TIMEOUT_MS,
): Promise<{ ok: true } | { ok: false; conflict: boolean; files: string[]; message: string }> {
  const args = mode === 'rebase'
    ? ['rebase', baseBranch]
    : ['merge', '--no-edit', baseBranch]
  try {
    await run(gitPath, worktreeDir, args, timeoutMs)
    return { ok: true }
  } catch (error) {
    const text = error instanceof Error ? error.message : String(error)
    const files = new Set<string>()
    for (const match of text.matchAll(/Merge conflict in (.+)$/gm)) files.add(match[1].trim())
    for (const match of text.matchAll(/CONFLICT \([^)]*\):\s*(.+?)\s+(?:deleted|modified) in/gi)) files.add(match[1].trim())
    const conflict = /CONFLICT|Automatic merge failed|could not apply/i.test(text) || files.size > 0
    if (mode === 'rebase') await tryRun(gitPath, worktreeDir, ['rebase', '--abort'])
    else await tryRun(gitPath, worktreeDir, ['merge', '--abort'])
    return { ok: false, conflict, files: [...files], message: text }
  }
}

/** Whether MERGE_HEAD exists during an in-progress merge. */
export async function hasMergeHead(gitPath: string, dir: string): Promise<boolean> {
  return (await revParse(gitPath, dir, 'MERGE_HEAD')) !== null
}

/** Abort an in-progress merge; never throws (best effort). */
export async function mergeAbort(gitPath: string, dir: string, timeoutMs = GIT_OP_TIMEOUT_MS): Promise<boolean> {
  const result = await tryRun(gitPath, dir, ['merge', '--abort'])
  void timeoutMs
  return result !== null
}

export interface MergeTreeCheck {
  supported: boolean
  conflict: boolean
  files: string[]
  error?: string
}

function mergeTreeFiles(stdout: string, stderr: string): string[] {
  const files = new Set<string>()
  const firstBlock = stdout.split(/\r?\n\r?\n/)[0] || ''
  const lines = firstBlock.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  for (const line of lines.slice(1)) {
    if (/^[0-9a-f]{40,64}$/i.test(line)) continue
    if (/^(auto-merging|conflict|error)\b/i.test(line)) continue
    files.add(line)
  }
  const all = `${stdout}\n${stderr}`
  for (const match of all.matchAll(/Merge conflict in (.+)$/gm)) files.add(match[1].trim())
  for (const match of all.matchAll(/CONFLICT \([^)]*\):\s*(.+?)\s+(?:deleted|modified) in/gi)) files.add(match[1].trim())
  return [...files]
}

/**
 * Dry-run a merge without touching either working tree.
 * Requires git >= 2.38 (`merge-tree --write-tree`); older versions report
 * `supported: false` so callers can fall back to an overlap-only warning.
 */
export function mergeTreeCheck(gitPath: string, dir: string, base: string, branch: string): Promise<MergeTreeCheck> {
  return new Promise((resolve) => {
    execFile(
      gitPath,
      ['-c', 'core.quotePath=false', 'merge-tree', '--write-tree', '--name-only', base, branch],
      { cwd: dir, env: GIT_ENV, windowsHide: true, maxBuffer: 16 * 1024 * 1024, timeout: GIT_OP_TIMEOUT_MS },
      (error, stdout, stderr) => {
        const out = String(stdout ?? '')
        const err = String(stderr ?? '')
        const text = `${err}\n${out}`.trim()
        if (!error) {
          resolve({ supported: true, conflict: false, files: [] })
          return
        }
        const code = typeof (error as any).code === 'number' ? (error as any).code : null
        const unsupported = /unknown option|usage:\s*git merge-tree|is not a git command/i.test(text) && code !== 1
        if (unsupported) {
          resolve({ supported: false, conflict: false, files: [], error: text })
          return
        }
        if (code === 1) {
          resolve({ supported: true, conflict: true, files: mergeTreeFiles(out, err) })
          return
        }
        resolve({ supported: true, conflict: false, files: [], error: text })
      },
    )
  })
}
