/**
 * Worktree initialization helpers: copying gitignored local files (e.g. `.env`)
 * from the main repository and running project-level shell commands (setup /
 * verification) inside a task worktree.
 */

import { spawn } from 'node:child_process'
import { promises as fs } from 'node:fs'
import { dirname, isAbsolute, normalize, relative, resolve } from 'node:path'
import * as gitx from '../gitx.js'
import type { TaskCommandResult, TaskVerifyResult, WorktreeTask } from '../models.js'
import { needTask, RuntimeContext, TaskError } from './types.js'

export const COPY_FILES_LIMIT = 32
export const COMMAND_OUTPUT_LIMIT = 4096
export const DEFAULT_COMMAND_TIMEOUT_MS = 120_000

/** Parse newline- or comma-separated relative paths into a deduplicated list. */
export function normalizeCopyFiles(input: unknown): string[] {
  const raw = Array.isArray(input)
    ? input.map((v) => String(v ?? ''))
    : typeof input === 'string'
      ? input.split(/[\r\n,，]+/)
      : []
  const out: string[] = []
  const seen = new Set<string>()
  for (const item of raw) {
    const cleaned = item.trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '')
    if (!cleaned || seen.has(cleaned)) continue
    seen.add(cleaned)
    out.push(cleaned)
    if (out.length >= COPY_FILES_LIMIT) break
  }
  return out
}

/**
 * Guard against path traversal and `.git` tampering. Only relative paths inside
 * the repository working tree are allowed.
 */
export function isSafeRelativePath(rel: string): boolean {
  if (!rel || isAbsolute(rel)) return false
  if (/^[a-zA-Z]:/.test(rel)) return false
  const norm = normalize(rel).replace(/\\/g, '/')
  if (!norm || norm === '.' || norm === '..' || norm.startsWith('../') || norm.includes('/../')) return false
  if (norm === '.git' || norm.startsWith('.git/')) return false
  return true
}

/**
 * Copy whitelisted relative files/directories from the main repository into a
 * freshly created worktree. Missing source files are skipped gracefully; unsafe
 * paths are ignored so a misconfigured project cannot escape the repo.
 */
export async function copyProjectFiles(
  repoPath: string,
  worktreePath: string,
  files: string[] | undefined,
): Promise<{ copied: string[]; skipped: string[] }> {
  const list = normalizeCopyFiles(files)
  const copied: string[] = []
  const skipped: string[] = []
  if (!list.length) return { copied, skipped }

  const repoRoot = resolve(repoPath)
  const wtRoot = resolve(worktreePath)

  for (const rel of list) {
    if (!isSafeRelativePath(rel)) {
      skipped.push(rel)
      continue
    }
    const src = resolve(repoRoot, rel)
    const dst = resolve(wtRoot, rel)
    const relFromRepo = relative(repoRoot, src).replace(/\\/g, '/')
    const relFromWt = relative(wtRoot, dst).replace(/\\/g, '/')
    if (relFromRepo.startsWith('..') || isAbsolute(relFromRepo) || relFromWt.startsWith('..') || isAbsolute(relFromWt)) {
      skipped.push(rel)
      continue
    }
    try {
      const stat = await fs.stat(src)
      await fs.mkdir(dirname(dst), { recursive: true })
      if (stat.isDirectory()) {
        await fs.cp(src, dst, { recursive: true, force: true })
      } else {
        await fs.copyFile(src, dst)
      }
      copied.push(rel)
    } catch {
      skipped.push(rel)
    }
  }
  return { copied, skipped }
}

/** Keep the tail of combined command output so logs stay bounded in the ledger. */
function trimOutput(text: string, maxChars = COMMAND_OUTPUT_LIMIT): string {
  const trimmed = text.trim()
  if (trimmed.length <= maxChars) return trimmed
  return '…\n' + trimmed.slice(trimmed.length - maxChars)
}

/**
 * Execute a shell command inside `cwd` (worktree) and capture exit code +
 * bounded stdout/stderr. Never throws on non-zero exit; returns a structured
 * `TaskCommandResult` instead so callers can persist and render failures.
 */
export function runShellCommand(
  cwd: string,
  command: string,
  timeoutMs = DEFAULT_COMMAND_TIMEOUT_MS,
): Promise<TaskCommandResult> {
  const cmd = String(command || '').trim()
  return new Promise((resolveResult) => {
    let settled = false
    let buf = ''
    const append = (chunk: Buffer | string) => {
      buf += String(chunk)
      if (buf.length > COMMAND_OUTPUT_LIMIT * 4) {
        buf = buf.slice(buf.length - COMMAND_OUTPUT_LIMIT * 2)
      }
    }
    const finish = (ok: boolean, exitCode: number | null, extra = '') => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      const combined = extra ? (buf ? `${buf}\n${extra}` : extra) : buf
      resolveResult({
        status: ok ? 'ok' : 'error',
        command: cmd,
        exitCode,
        output: trimOutput(combined),
        at: Date.now(),
      })
    }

    let child: ReturnType<typeof spawn>
    try {
      child = spawn(cmd, { cwd, shell: true, windowsHide: true })
    } catch (error) {
      finish(false, null, error instanceof Error ? error.message : String(error))
      return
    }

    const timer = setTimeout(() => {
      try { child.kill() } catch { /* ignore */ }
      finish(false, null, `Command timed out after ${Math.round(timeoutMs / 1000)}s`)
    }, timeoutMs)

    if (child.stdout) child.stdout.on('data', append)
    if (child.stderr) child.stderr.on('data', append)
    child.on('error', (error) => finish(false, null, error.message))
    child.on('close', (code) => finish(code === 0, typeof code === 'number' ? code : null))
  })
}

/** Re-run a project's setup files copy and setupCommand inside an existing task worktree. */
export async function runTaskSetup(ctx: RuntimeContext, id: string): Promise<WorktreeTask> {
  const task = needTask(ctx, id)
  if (task.cleanedAt) throw new TaskError('worktree 已清理，无法执行初始化命令', 400)
  const exists = await fs.stat(task.worktreePath).then((s) => s.isDirectory()).catch(() => false)
  if (!exists) throw new TaskError('worktree 目录不存在，无法执行初始化命令', 400)
  const project = task.projectId ? ctx.store.getProject(task.projectId) : undefined
  if (!project) throw new TaskError('所属项目不存在', 404)
  if (!project.setupCommand && !(project.copyFiles && project.copyFiles.length)) {
    throw new TaskError('项目未配置初始化文件或初始化命令', 400)
  }
  const copyOutcome = project.copyFiles?.length
    ? await copyProjectFiles(project.repoPath, task.worktreePath, project.copyFiles)
    : { copied: [], skipped: [] }
  const setupResult = project.setupCommand
    ? await runShellCommand(task.worktreePath, project.setupCommand)
    : undefined

  const fresh = ctx.store.getTask(id) || task
  if (copyOutcome.copied.length) fresh.copiedFiles = copyOutcome.copied
  if (setupResult) fresh.setupResult = setupResult
  fresh.updatedAt = Date.now()
  ctx.store.putTask(fresh)
  return fresh
}

/** Run the project's verifyCommand inside a task worktree and record the result against HEAD. */
export async function runTaskVerify(ctx: RuntimeContext, id: string): Promise<WorktreeTask> {
  const task = needTask(ctx, id)
  if (task.cleanedAt) throw new TaskError('worktree 已清理，无法执行验收命令', 400)
  const exists = await fs.stat(task.worktreePath).then((s) => s.isDirectory()).catch(() => false)
  if (!exists) throw new TaskError('worktree 目录不存在，无法执行验收命令', 400)
  const project = task.projectId ? ctx.store.getProject(task.projectId) : undefined
  const cmd = project?.verifyCommand?.trim()
  if (!cmd) throw new TaskError('项目未配置验收命令', 400)

  const headSha = (await gitx.revParse(ctx.gitPath, task.worktreePath, 'HEAD')) || ''
  const result = await runShellCommand(task.worktreePath, cmd)
  const verify: TaskVerifyResult = { ...result, headSha }

  const fresh = ctx.store.getTask(id) || task
  fresh.lastVerify = verify
  fresh.updatedAt = Date.now()
  ctx.store.putTask(fresh)
  return fresh
}
