import { randomBytes } from 'node:crypto'
import { App } from './app.js'
import { TaskError } from './runtime.js'
import { absPath } from './runtime/types.js'
import { TaskMetaPatch } from './store.js'

const PREFIX = '/dsh-worktree/api'
const MAX_BODY = 64 * 1024
const BOARD_CLIENT = 'worktree-board'

interface RouteDef {
  kind: 'exact'
  path: string
  handler: (req: any, res: any) => void | Promise<void>
}

function header(req: any, name: string): string | undefined {
  const v = req.headers?.[name]
  return Array.isArray(v) ? v[0] : v
}

function readJson(req: any): Promise<Record<string, any>> {
  return new Promise((resolve, reject) => {
    let settled = false
    const fail = (err: Error & { status?: number }) => {
      if (settled) return
      settled = true
      reject(err)
    }
    const type = String(header(req, 'content-type') || '').toLowerCase()
    if (!type.includes('application/json')) {
      fail(Object.assign(new Error('请求需要 application/json'), { status: 415 }))
      return
    }
    let size = 0
    const chunks: Buffer[] = []
    req.on('data', (c: Buffer) => {
      if (settled) return
      size += c.length
      if (size > MAX_BODY) {
        fail(Object.assign(new Error('请求体过大'), { status: 413 }))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => {
      if (settled) return
      try {
        const parsed = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          fail(Object.assign(new Error('请求体必须是 JSON 对象'), { status: 400 }))
          return
        }
        settled = true
        resolve(parsed)
      } catch {
        fail(Object.assign(new Error('请求体不是合法 JSON'), { status: 400 }))
      }
    })
    req.on('error', (err: any) => fail(err))
  })
}

function send(res: any, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

export function registerHttp(app: App): () => void {
  const table = new Map<string, Map<string, (req: any, res: any) => void | Promise<void>>>()

  const trusted = (req: any): boolean => {
    if ((header(req, 'sec-fetch-site') || '').toLowerCase() === 'cross-site') return false
    const origin = header(req, 'origin')
    if (origin === undefined) return true
    try {
      return new URL(origin).host === header(req, 'host')
    } catch {
      return false
    }
  }
  const requireToken = (req: any): void => {
    const token = header(req, 'x-dsh-worktree-token')
    if (!token || !app.tokens.has(token)) throw Object.assign(new Error('工作台 token 无效或已过期'), { status: 403, code: 'bad-token' })
  }
  const q = (req: any, name: string): string => {
    try {
      return new URL(req.url, 'http://localhost').searchParams.get(name) || ''
    } catch {
      return ''
    }
  }

  const route = (path: string, method: string, handler: (req: any, res: any) => void | Promise<void>) => {
    let m = table.get(path)
    if (!m) {
      m = new Map()
      table.set(path, m)
    }
    m.set(method, handler)
  }

  // Server-Sent Events (SSE) broadcaster so every open workbench tab refreshes
  // immediately after any mutation instead of waiting for the next poll tick.
  const sseClients = new Set<any>()
  const emitChange = (reason: string) => {
    if (!sseClients.size) return
    const payload = `event: changed\ndata: ${JSON.stringify({ reason, at: Date.now() })}\n\n`
    for (const res of sseClients) {
      try {
        res.write(payload)
      } catch {
        sseClients.delete(res)
      }
    }
  }

  const postJson = (
    path: string,
    fn: (body: Record<string, any>, req: any) => Promise<unknown> | unknown,
    opts?: { notify?: boolean },
  ) => {
    route(path, 'POST', async (req, res) => {
      requireToken(req)
      const body = await readJson(req)
      const out = await fn(body, req)
      if (opts?.notify !== false) emitChange(path)
      send(res, 200, out)
    })
  }

  route('events', 'GET', (req, res) => {
    const token = header(req, 'x-dsh-worktree-token') || q(req, 'token')
    if (!token || !app.tokens.has(token)) {
      return send(res, 403, { error: 'bad-token', message: '工作台 token 无效或已过期' })
    }
    res.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-store',
      connection: 'keep-alive',
      'x-content-type-options': 'nosniff',
    })
    res.write(': connected\n\n')
    sseClients.add(res)
    const ping = setInterval(() => {
      try { res.write(': ping\n\n') } catch { sseClients.delete(res); clearInterval(ping) }
    }, 25_000)
    if (typeof ping.unref === 'function') ping.unref()
    const cleanup = () => {
      clearInterval(ping)
      sseClients.delete(res)
    }
    req.on('close', cleanup)
    res.on('close', cleanup)
  })

  const mintBoardToken = (clientId: string, res: any) => {
    // The board is a global page, not a session dock: one client key is enough.
    if (clientId !== BOARD_CLIENT) return send(res, 403, { error: 'unknown client' })
    const token = randomBytes(24).toString('hex')
    app.tokens.set(token, clientId)
    send(res, 200, { token })
  }

  route('session', 'POST', async (req, res) => {
    const body = await readJson(req)
    mintBoardToken(String(body.sessionId || BOARD_CLIENT), res)
  })

  // Compatibility: the client always POSTs, but hosts that prefetch a panel's
  // endpoint with GET got a 405 here. Minting is idempotent, so answer both.
  route('session', 'GET', async (req, res) => {
    mintBoardToken(q(req, 'sessionId') || BOARD_CLIENT, res)
  })

  route('config', 'GET', async (_req, res) => send(res, 200, { config: app.config, environment: await app.runtime.environment() }))

  // Recents reveal absolute paths from this machine, so they need the same
  // board token as every other read that is not a static config.
  route('recents', 'GET', async (req, res) => {
    requireToken(req)
    send(res, 200, { dirs: app.store.listRecents() })
  })
  route('recents/clear', 'POST', async (req, res) => {
    requireToken(req)
    app.store.clearRecents()
    send(res, 200, { ok: true })
  })

  route('acceptance-criteria', 'GET', async (_req, res) => send(res, 200, { items: app.runtime.listAcceptanceCriteria() }))
  route('acceptance-criteria/add', 'POST', async (req, res) => {
    requireToken(req)
    const body = await readJson(req)
    try {
      const items = app.runtime.addAcceptanceCriteria(Array.isArray(body.items) ? body.items.map(String) : [String(body.text || '')])
      send(res, 200, { items })
    } catch (error) {
      send(res, 400, { error: error instanceof Error ? error.message : String(error) })
    }
  })
  route('acceptance-criteria/delete', 'POST', async (req, res) => {
    requireToken(req)
    const body = await readJson(req)
    try {
      send(res, 200, { items: app.runtime.removeAcceptanceCriterion(String(body.text || '')) })
    } catch (error) {
      send(res, 400, { error: error instanceof Error ? error.message : String(error) })
    }
  })
  route('acceptance-criteria/set', 'POST', async (req, res) => {
    requireToken(req)
    const body = await readJson(req)
    try {
      send(res, 200, { items: app.runtime.setAcceptanceCriteria(Array.isArray(body.items) ? body.items.map(String) : []) })
    } catch (error) {
      send(res, 400, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  route('templates', 'GET', async (_req, res) => send(res, 200, { templates: app.runtime.listTaskTemplates() }))
  postJson('templates/save', (body) => ({
    templates: app.runtime.saveTaskTemplate({
      id: body.id === undefined ? undefined : String(body.id),
      name: String(body.name || ''),
      title: body.title === undefined ? undefined : String(body.title),
      description: body.description === undefined ? undefined : String(body.description),
      criteria: Array.isArray(body.criteria) ? body.criteria.map(String) : undefined,
    }),
  }))
  postJson('templates/delete', (body) => ({ templates: app.runtime.deleteTaskTemplate(String(body.id || '')) }))

  route('branches', 'GET', async (req, res) => {
    const dir = q(req, 'path')
    if (!dir) return send(res, 400, { error: 'path required' })
    try {
      const info = await app.runtime.branches(dir)
      send(res, 200, info)
    } catch (error) {
      send(res, 400, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  postJson('publish', async (body) => ({
    task: await app.runtime.publish({
      projectId: body.projectId ? String(body.projectId) : undefined,
      repoPath: body.repoPath ? String(body.repoPath) : undefined,
      baseBranch: body.baseBranch ? String(body.baseBranch) : undefined,
      title: String(body.title || ''),
      description: String(body.description || ''),
      branchName: body.branchName ? String(body.branchName) : undefined,
      parentId: body.parentId ? String(body.parentId) : undefined,
      carryLeftover: body.carryLeftover === true,
      start: body.start !== false,
      autoBind: false,
      model: body.model && typeof body.model === 'object' ? body.model : undefined,
      acceptanceCriteria: Array.isArray(body.acceptanceCriteria) ? body.acceptanceCriteria.map(String) : undefined,
      tags: body.tags,
      priority: body.priority,
    }),
  }))

  route('projects', 'GET', async (req, res) => {
    requireToken(req)
    const includeArchived = q(req, 'includeArchived') === '1'
    const views = await app.runtime.projectViews({ includeArchived })
    send(res, 200, { projects: views })
  })

  postJson('projects/add', async (body) => {
    // Re-adding the same repo is idempotent on the backend; tell the client
    // so the dialog can say "already added" instead of claiming a new project.
    const wanted = body.repoPath ? absPath(String(body.repoPath)) : ''
    const already = wanted ? app.store.findProjectByRepo(wanted) : undefined
    const project = await app.runtime.addProject({
      repoPath: String(body.repoPath || ''),
      name: body.name ? String(body.name) : undefined,
      baseBranch: body.baseBranch ? String(body.baseBranch) : undefined,
      dirName: body.dirName ? String(body.dirName) : undefined,
      branchPrefix: body.branchPrefix ? String(body.branchPrefix) : undefined,
    })
    return { project, existing: !!already }
  })

  postJson('projects/update', async (body) => ({
    project: await app.runtime.updateProject(String(body.id || ''), {
      name: body.name === undefined ? undefined : String(body.name),
      baseBranch: body.baseBranch === undefined ? undefined : String(body.baseBranch),
      dirName: body.dirName === undefined ? undefined : String(body.dirName),
      branchPrefix: body.branchPrefix === undefined ? undefined : String(body.branchPrefix),
      mergeGate: body.mergeGate === undefined ? undefined : String(body.mergeGate) as 'off' | 'criteria' | 'verify' | 'both',
      copyFiles: body.copyFiles === undefined ? undefined : body.copyFiles,
      setupCommand: body.setupCommand === undefined ? undefined : String(body.setupCommand),
      verifyCommand: body.verifyCommand === undefined ? undefined : String(body.verifyCommand),
    }),
  }))

  postJson('projects/delete', (body) => app.runtime.deleteProject(String(body.id || ''), {
    withTasks: !!body.withTasks,
    withWorktrees: body.withWorktrees === undefined ? true : !!body.withWorktrees,
  }))

  postJson('projects/cleanup-merged', async (body) => ({
    ok: true,
    ...(await app.runtime.cleanupMerged(String(body.id || ''), { deleteBranch: body.deleteBranch === true })),
  }))

  route('projects/orphans', 'GET', async (req, res) => {
    requireToken(req)
    send(res, 200, { orphans: await app.runtime.scanOrphans(q(req, 'id')) })
  })

  postJson('projects/prune-orphans', async (body) => ({
    ok: true,
    ...(await app.runtime.pruneOrphans(String(body.id || ''), {
      paths: Array.isArray(body.paths) ? body.paths.map(String) : undefined,
    })),
  }))

  route('tasks', 'GET', async (req, res) => {
    requireToken(req)
    const includeArchived = q(req, 'includeArchived') === '1'
    const views = await app.runtime.views({ includeArchived })
    send(res, 200, { tasks: views })
  })

  // Per-file diff for the review screen. Read-only, so it stays on GET with an
  // id query param alongside the other board reads.
  route('task/diff', 'GET', async (req, res) => {
    requireToken(req)
    const id = q(req, 'id')
    if (!id) return send(res, 400, { error: 'id required' })
    try {
      send(res, 200, { diff: await app.runtime.diff(id) })
    } catch (error) {
      if (error instanceof TaskError) return send(res, error.status, { error: error.message })
      send(res, 500, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  route('task/stash-diff', 'GET', async (req, res) => {
    requireToken(req)
    const id = q(req, 'id')
    if (!id) return send(res, 400, { error: 'id required' })
    try {
      send(res, 200, await app.runtime.stashDiff(id, q(req, 'sha') || undefined))
    } catch (error) {
      if (error instanceof TaskError) return send(res, error.status, { error: error.message, ...(error.code ? { code: error.code } : {}) })
      send(res, 500, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  route('bind', 'POST', async (req, res) => {
    requireToken(req)
    const body = await readJson(req)
    const id = String(body.id || '')
    const sessionId = String(body.sessionId || '')
    if (!id || !sessionId) return send(res, 400, { error: 'id and sessionId required' })
    try {
      const lease = body.lease === undefined ? undefined : String(body.lease || '')
      send(res, 200, { task: await app.runtime.bind(id, sessionId, lease ? { lease } : undefined) })
    } catch (error) {
      if (error instanceof TaskError) return send(res, error.status, { error: error.message, code: error.code })
      send(res, 500, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  // Claim/abandon the exclusive right to create the session for one task.
  // The client claims before it calls remote.session.create, so two windows
  // publishing the same task cannot both start an agent (see store.claimTask).
  route('bind/claim', 'POST', async (req, res) => {
    requireToken(req)
    const body = await readJson(req)
    const id = String(body.id || '')
    const owner = String(body.owner || '')
    if (!id) return send(res, 400, { error: 'id required' })
    try {
      const result = app.store.claimTask(id, owner)
      if (result.ok) return send(res, 200, { task: result.task, lease: result.lease })
      if (result.conflict === 'missing') return send(res, 404, { error: `任务不存在：${id}`, code: 'missing' })
      const title = (result.other && result.other.title) || id
      if (result.conflict === 'lease-held') {
        return send(res, 409, {
          error: `另一个窗口正在为任务「${title}」创建会话，请稍后刷新`,
          code: 'lease-held',
          task: result.other || null,
        })
      }
      return send(res, 409, { error: `任务「${title}」已绑定其他会话，请刷新后再试`, code: 'task-bound', task: result.other || null })
    } catch (error) {
      if (error instanceof TaskError) return send(res, error.status, { error: error.message, code: error.code })
      send(res, 500, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  // Give a claim back when session creation or the first prompt failed, so the
  // task is immediately publishable again instead of waiting for the TTL.
  route('bind/release', 'POST', async (req, res) => {
    requireToken(req)
    const body = await readJson(req)
    const id = String(body.id || '')
    const lease = String(body.lease || '')
    if (!id || !lease) return send(res, 400, { error: 'id and lease required' })
    try {
      send(res, 200, { released: app.store.releaseBindLease(id, lease) })
    } catch (error) {
      if (error instanceof TaskError) return send(res, error.status, { error: error.message, code: error.code })
      send(res, 500, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  // Manual recovery for a binding no live DSH process can confirm (e.g. the
  // window that created the session is frozen). Deliberately explicit.
  route('session/reset', 'POST', async (req, res) => {
    requireToken(req)
    const body = await readJson(req)
    const id = String(body.id || '')
    if (!id) return send(res, 400, { error: 'id required' })
    try {
      send(res, 200, { task: app.runtime.resetSession(id) })
    } catch (error) {
      if (error instanceof TaskError) return send(res, error.status, { error: error.message, code: error.code })
      send(res, 500, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  route('task/merge-preflight', 'POST', async (req, res) => {
    requireToken(req)
    const body = await readJson(req)
    try {
      const preflight = await app.runtime.mergePreflight(String(body.id || ''), {
        switchToBase: body.switchToBase !== false,
        restoreAfter: body.restoreAfter !== false,
      })
      send(res, 200, { preflight })
    } catch (error) {
      if (error instanceof TaskError) return send(res, error.status, { error: error.message, code: error.code })
      send(res, 500, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  route('task/merge-preview', 'POST', async (req, res) => {
    requireToken(req)
    const body = await readJson(req)
    try {
      const preview = await app.runtime.mergePreview(String(body.id || ''), { force: body.force === true })
      send(res, 200, { preview })
    } catch (error) {
      if (error instanceof TaskError) return send(res, error.status, { error: error.message })
      send(res, 500, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  postJson('task/checkout-preflight', async (body) => ({ preflight: await app.runtime.checkoutPreflight(String(body.id || '')) }), { notify: false })
  postJson('task/back-preflight', async (body) => ({ preflight: await app.runtime.backPreflight(String(body.id || '')) }), { notify: false })

  const act = (name: string, fn: (id: string, body: any) => Promise<unknown>) => {
    postJson(`task/${name}`, async (body) => {
      const id = String(body.id || '')
      await fn(id, body)
      const task = app.store.getTask(id)
      const warning = app.runtime.takeWarning(id)
      const partial = app.runtime.takePartial(id)
      const extra = { ...(warning ? { warning } : {}), ...(partial ? { partial } : {}) }
      if (!task) return { ok: true, deleted: true, ...extra }
      return { ok: true, view: await app.runtime.view(task), ...extra }
    })
  }

  act('checkout', async (id, body) => app.runtime.checkout(id, { strategy: body.strategy, expectedSha: body.expectedSha ? String(body.expectedSha) : undefined }))
  act('back', async (id, body) => app.runtime.back(id, { strategy: body.strategy, expectedSha: body.expectedSha ? String(body.expectedSha) : undefined }))
  act('stash', async (id, body) => (String(body.action || '') === 'drop'
    ? app.runtime.dropStash(id, body.sha ? String(body.sha) : undefined)
    : app.runtime.applyStash(id, body.sha ? String(body.sha) : undefined)))
  act('merge', async (id, body) => app.runtime.merge(id, {
    switchToBase: body.switchToBase === true,
    restoreAfter: body.restoreAfter !== undefined ? body.restoreAfter === true : body.restoreTo !== false,
    expectedTip: body.expectedTip ? String(body.expectedTip) : undefined,
    expectedBase: body.expectedBase ? String(body.expectedBase) : undefined,
    dirtyStrategy: body.dirtyStrategy === 'stash' ? 'stash' : 'refuse',
    strategy: body.strategy === 'squash' || body.strategy === 'ff-only' ? body.strategy : 'no-ff',
    commitMessage: body.commitMessage ? String(body.commitMessage) : undefined,
  }))
  act('merge-restore', async (id) => app.runtime.restoreAfterMerge(id))
  act('cleanup', async (id, body) => app.runtime.cleanup(id, { force: !!body.force, deleteBranch: !!body.deleteBranch, forceDeleteBranch: !!body.forceDeleteBranch }))
  act('archive', async (id) => app.runtime.archive(id))
  act('unarchive', async (id) => app.runtime.unarchive(id))
  act('criteria', async (id, body) => app.runtime.setCriterionChecked(id, String(body.text || ''), body.checked === true))
  act('pin', async (id, body) => app.runtime.setTaskPinned(id, body.pinned === true))
  act('setup', async (id) => app.runtime.runSetup(id))
  act('verify', async (id) => app.runtime.runVerify(id))
  postJson('task/open', (body) => app.runtime.openWorktree(
    String(body.id || ''),
    String(body.target || '') as any,
    body.editor ? String(body.editor) : undefined,
  ))
  postJson('task/push', async (body) => ({
    ok: true,
    ...(await app.runtime.push(String(body.id || ''), {
      remote: body.remote ? String(body.remote) : undefined,
      forceWithLease: body.forceWithLease === true,
    })),
  }))
  postJson('task/pr', async (body) => ({
    ok: true,
    ...(await app.runtime.createPr(String(body.id || ''), {
      title: body.title ? String(body.title) : undefined,
      body: body.body ? String(body.body) : undefined,
      draft: body.draft === true,
      remote: body.remote ? String(body.remote) : undefined,
      pushFirst: body.pushFirst !== false,
    })),
  }))
  postJson('task/sync', async (body) => {
    const id = String(body.id || '')
    const mode = body.mode === 'rebase' ? 'rebase' : 'merge'
    const result = await app.runtime.syncBaseline(id, mode)
    const task = app.store.getTask(id)
    const view = task ? await app.runtime.view(task) : null
    return { ...result, view }
  })
  // Build the patch from keys the body really carries: a blanket `{tags,
  // priority, notes}` with undefined values would otherwise clear fields.
  act('meta', async (id, body) => {
    const patch: TaskMetaPatch = {}
    if (Object.prototype.hasOwnProperty.call(body, 'tags')) patch.tags = body.tags
    if (Object.prototype.hasOwnProperty.call(body, 'priority')) patch.priority = body.priority
    if (Object.prototype.hasOwnProperty.call(body, 'notes')) patch.notes = body.notes
    app.runtime.updateTaskMeta(id, patch)
  })
  act('delete', async (id) => app.runtime.delete(id))

  const routes: RouteDef[] = []
  for (const [path, methods] of table) {
    routes.push({
      kind: 'exact',
      path: `${PREFIX}/${path}`,
      async handler(req: any, res: any) {
        try {
          if (!trusted(req)) return send(res, 403, { error: 'untrusted-origin' })
          const fn = methods.get(req.method)
          if (!fn) return send(res, 405, { error: 'method-not-allowed' })
          await fn(req, res)
        } catch (error: any) {
          if (error instanceof TaskError) {
            return send(res, error.status, { error: error.message, ...(error.code ? { code: error.code } : {}) })
          }
          send(res, error?.status || 500, { error: error?.code || 'internal', message: error instanceof Error ? error.message : String(error) })
        }
      },
    })
  }

  return app.ctx.inject(['webServer'], (host: any) => {
    const ws = host.webServer
    if (!ws || typeof ws.register !== 'function') return () => {}
    const offs: Array<() => void> = []
    for (const r of routes) {
      try {
        offs.push(ws.register(r))
      } catch {
        /* noop */
      }
    }
    return () => {
      for (const res of sseClients) {
        try { res.end() } catch { /* noop */ }
      }
      sseClients.clear()
      for (const off of offs) {
        try {
          off()
        } catch {
          /* noop */
        }
      }
    }
  })
}
