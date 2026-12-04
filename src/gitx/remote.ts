/**
 * Remote operations: pushing task branches and creating pull requests via `gh`.
 */

import { execFile } from 'node:child_process'
import { GIT_ENV, GIT_OP_TIMEOUT_MS, run } from './exec.js'

export interface PushOptions {
  remote?: string
  setUpstream?: boolean
  forceWithLease?: boolean
  timeoutMs?: number
}

export async function pushBranch(
  gitPath: string,
  repoDir: string,
  branch: string,
  opts: PushOptions = {},
): Promise<{ remote: string; branch: string; output: string }> {
  const remote = String(opts.remote || 'origin').trim() || 'origin'
  const args = ['push']
  if (opts.setUpstream !== false) args.push('-u')
  if (opts.forceWithLease) args.push('--force-with-lease')
  args.push(remote, branch)
  const res = await run(gitPath, repoDir, args, opts.timeoutMs ?? GIT_OP_TIMEOUT_MS)
  const output = `${res.stdout || ''}\n${res.stderr || ''}`.trim()
  return { remote, branch, output }
}

export interface CreatePrOptions {
  title: string
  body: string
  base: string
  head: string
  draft?: boolean
  timeoutMs?: number
}

/**
 * Create a GitHub Pull Request using the local `gh` CLI.
 * Returns the created PR URL on success, or throws an Error with actionable text.
 */
export function createPullRequest(
  repoDir: string,
  opts: CreatePrOptions,
): Promise<{ url: string; output: string }> {
  const args = [
    'pr', 'create',
    '--title', opts.title,
    '--body', opts.body,
    '--base', opts.base,
    '--head', opts.head,
  ]
  if (opts.draft) args.push('--draft')
  return new Promise((resolve, reject) => {
    execFile(
      'gh',
      args,
      { cwd: repoDir, env: GIT_ENV, windowsHide: true, maxBuffer: 4 * 1024 * 1024, timeout: opts.timeoutMs ?? GIT_OP_TIMEOUT_MS },
      (error, stdout, stderr) => {
        const out = String(stdout ?? '').trim()
        const err = String(stderr ?? '').trim()
        if (error) {
          if ((error as any).code === 'ENOENT') {
            reject(new Error('未检测到 GitHub CLI (`gh`)，请先安装并执行 `gh auth login`'))
            return
          }
          reject(new Error(err || out || error.message))
          return
        }
        const urlMatch = out.match(/https?:\/\/\S+/)
        resolve({ url: urlMatch ? urlMatch[0] : out, output: out })
      },
    )
  })
}
