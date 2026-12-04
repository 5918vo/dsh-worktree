/**
 * Launch local tools (file explorer, terminal, editor) directly at a task's
 * worktree directory.
 */

import { spawn } from 'node:child_process'
import { promises as fs } from 'node:fs'
import { needTask, RuntimeContext, TaskError } from './types.js'

export type OpenTarget = 'explorer' | 'terminal' | 'editor'

export interface OpenLaunchSpec {
  command: string
  args: string[]
  shell?: boolean
}

export function isOpenTarget(value: unknown): value is OpenTarget {
  return value === 'explorer' || value === 'terminal' || value === 'editor'
}

const SAFE_EDITOR_RE = /^[a-zA-Z0-9._\\/: -]{1,128}$/

/** Pure command builder for each platform so launching logic is unit-testable. */
export function buildOpenSpec(
  worktreePath: string,
  target: OpenTarget,
  platform: NodeJS.Platform = process.platform,
  editorCommand = 'code',
): OpenLaunchSpec {
  const editor = String(editorCommand || 'code').trim() || 'code'
  if (target === 'editor') {
    if (!SAFE_EDITOR_RE.test(editor)) {
      throw new TaskError('编辑器命令包含不允许的特殊字符', 400)
    }
    return { command: editor, args: [worktreePath], shell: platform === 'win32' }
  }
  if (target === 'explorer') {
    if (platform === 'win32') return { command: 'explorer.exe', args: [worktreePath] }
    if (platform === 'darwin') return { command: 'open', args: [worktreePath] }
    return { command: 'xdg-open', args: [worktreePath] }
  }
  // terminal
  if (platform === 'win32') {
    return { command: 'cmd.exe', args: ['/c', 'start', '""', '/D', worktreePath, 'powershell.exe'] }
  }
  if (platform === 'darwin') {
    return { command: 'open', args: ['-a', 'Terminal', worktreePath] }
  }
  return { command: 'x-terminal-emulator', args: ['--working-directory', worktreePath] }
}

/** Validate the task worktree exists and spawn the requested local tool detached. */
export async function openTaskWorktree(
  ctx: RuntimeContext,
  id: string,
  target: OpenTarget,
  editorCommand?: string,
): Promise<{ ok: true; target: OpenTarget; path: string }> {
  const task = needTask(ctx, id)
  if (task.cleanedAt) throw new TaskError('worktree 已清理，无法打开目录', 400)
  const exists = await fs.stat(task.worktreePath).then((s) => s.isDirectory()).catch(() => false)
  if (!exists) throw new TaskError('worktree 目录不存在，无法打开', 400)
  const spec = buildOpenSpec(task.worktreePath, target, process.platform, editorCommand)
  const child = spawn(spec.command, spec.args, {
    cwd: task.worktreePath,
    detached: true,
    stdio: 'ignore',
    shell: !!spec.shell,
    windowsHide: target !== 'terminal',
  })
  child.unref()
  return { ok: true, target, path: task.worktreePath }
}
