import { App } from '../../app.js'
import { TaskError } from '../../runtime.js'
import { TaskMetaPatch } from '../../store.js'
import { HttpRouter, queryParam, readJson, sendJson, sendTaskError } from '../core.js'

function pickTaskMetaPatch(body: any): TaskMetaPatch {
  const patch: TaskMetaPatch = {}
  if (Object.prototype.hasOwnProperty.call(body, 'tags')) patch.tags = body.tags
  if (Object.prototype.hasOwnProperty.call(body, 'priority')) patch.priority = body.priority
  if (Object.prototype.hasOwnProperty.call(body, 'notes')) patch.notes = body.notes
  if (Object.prototype.hasOwnProperty.call(body, 'dependsOn')) patch.dependsOn = body.dependsOn
  if (Object.prototype.hasOwnProperty.call(body, 'dueAt')) patch.dueAt = body.dueAt
  if (Object.prototype.hasOwnProperty.call(body, 'estimate')) patch.estimate = body.estimate
  return patch
}

export function registerTaskRoutes(router: HttpRouter, app: App): void {
  router.add('publish', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const task = await app.runtime.publish({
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
        dueAt: body.dueAt,
        estimate: body.estimate,
      })
      sendJson(res, 200, { task })
    } catch (error) {
      sendTaskError(res, error, false)
    }
  })

  router.add('tasks', 'GET', async (req, res) => {
    router.requireToken(req)
    const includeArchived = queryParam(req, 'includeArchived') === '1'
    sendJson(res, 200, { tasks: await app.runtime.views({ includeArchived }) })
  })

  router.add('task/diff', 'GET', async (req, res) => {
    router.requireToken(req)
    const id = queryParam(req, 'id')
    if (!id) return sendJson(res, 400, { error: 'id required' })
    try {
      sendJson(res, 200, { diff: await app.runtime.diff(id) })
    } catch (error) {
      sendTaskError(res, error, false)
    }
  })

  router.add('task/stash-diff', 'GET', async (req, res) => {
    router.requireToken(req)
    const id = queryParam(req, 'id')
    if (!id) return sendJson(res, 400, { error: 'id required' })
    try {
      sendJson(res, 200, await app.runtime.stashDiff(id, queryParam(req, 'sha') || undefined))
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('bind', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    const id = String(body.id || '')
    const sessionId = String(body.sessionId || '')
    if (!id || !sessionId) return sendJson(res, 400, { error: 'id and sessionId required' })
    try {
      const lease = body.lease === undefined ? undefined : String(body.lease || '')
      sendJson(res, 200, { task: await app.runtime.bind(id, sessionId, lease ? { lease } : undefined) })
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('bind/claim', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    const id = String(body.id || '')
    const owner = String(body.owner || '')
    if (!id) return sendJson(res, 400, { error: 'id required' })
    try {
      const result = app.store.claimTask(id, owner)
      if (result.ok) return sendJson(res, 200, { task: result.task, lease: result.lease })
      if (result.conflict === 'missing') return sendJson(res, 404, { error: `任务不存在：${id}`, code: 'missing' })
      const title = (result.other && result.other.title) || id
      if (result.conflict === 'lease-held') {
        return sendJson(res, 409, {
          error: `另一个窗口正在为任务「${title}」创建会话，请稍后刷新`,
          code: 'lease-held',
          task: result.other || null,
        })
      }
      return sendJson(res, 409, {
        error: `任务「${title}」已绑定其他会话，请刷新后再试`,
        code: 'task-bound',
        task: result.other || null,
      })
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('bind/release', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    const id = String(body.id || '')
    const lease = String(body.lease || '')
    if (!id || !lease) return sendJson(res, 400, { error: 'id and lease required' })
    try {
      sendJson(res, 200, { released: app.store.releaseBindLease(id, lease) })
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('session/reset', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    const id = String(body.id || '')
    if (!id) return sendJson(res, 400, { error: 'id required' })
    try {
      sendJson(res, 200, { task: app.runtime.resetSession(id) })
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('task/merge-preflight', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const preflight = await app.runtime.mergePreflight(String(body.id || ''), {
        switchToBase: body.switchToBase !== false,
        restoreAfter: body.restoreAfter !== false,
      })
      sendJson(res, 200, { preflight })
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('task/merge-preview', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const preview = await app.runtime.mergePreview(String(body.id || ''), { force: body.force === true })
      sendJson(res, 200, { preview })
    } catch (error) {
      sendTaskError(res, error, false)
    }
  })

  router.add('task/checkout-preflight', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      sendJson(res, 200, { preflight: await app.runtime.checkoutPreflight(String(body.id || '')) })
    } catch (error) {
      sendTaskError(res, error, false)
    }
  })

  router.add('task/back-preflight', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      sendJson(res, 200, { preflight: await app.runtime.backPreflight(String(body.id || '')) })
    } catch (error) {
      sendTaskError(res, error, false)
    }
  })

  const registerTaskAction = (name: string, fn: (id: string, body: any) => Promise<unknown> | unknown) => {
    router.add(`task/${name}`, 'POST', async (req, res) => {
      router.requireToken(req)
      const body = await readJson(req)
      const id = String(body.id || '')
      try {
        await fn(id, body)
        router.emitChange(`task-${name}`)
        const task = app.store.getTask(id)
        const warning = app.runtime.takeWarning(id)
        const partial = app.runtime.takePartial(id)
        const extra = { ...(warning ? { warning } : {}), ...(partial ? { partial } : {}) }
        if (!task) return sendJson(res, 200, { ok: true, deleted: true, ...extra })
        sendJson(res, 200, { ok: true, view: await app.runtime.view(task), ...extra })
      } catch (error) {
        sendTaskError(res, error)
      }
    })
  }

  registerTaskAction('checkout', (id, body) =>
    app.runtime.checkout(id, {
      strategy: body.strategy,
      expectedSha: body.expectedSha ? String(body.expectedSha) : undefined,
    }),
  )
  registerTaskAction('back', (id, body) =>
    app.runtime.back(id, {
      strategy: body.strategy,
      expectedSha: body.expectedSha ? String(body.expectedSha) : undefined,
    }),
  )
  registerTaskAction('stash', (id, body) =>
    String(body.action || '') === 'drop'
      ? app.runtime.dropStash(id, body.sha ? String(body.sha) : undefined)
      : app.runtime.applyStash(id, body.sha ? String(body.sha) : undefined),
  )
  registerTaskAction('merge', (id, body) =>
    app.runtime.merge(id, {
      switchToBase: body.switchToBase === true,
      restoreAfter: body.restoreAfter !== undefined ? body.restoreAfter === true : body.restoreTo !== false,
      expectedTip: body.expectedTip ? String(body.expectedTip) : undefined,
      expectedBase: body.expectedBase ? String(body.expectedBase) : undefined,
      strategy: body.strategy === 'squash' || body.strategy === 'ff-only' ? body.strategy : 'no-ff',
      dirtyStrategy: body.dirtyStrategy === 'stash' ? 'stash' : 'refuse',
    }),
  )
  registerTaskAction('setup', (id) => app.runtime.runTaskSetup(id))
  registerTaskAction('verify', (id) => app.runtime.runTaskVerify(id))
  registerTaskAction('merge-restore', (id) => app.runtime.restoreAfterMerge(id))
  registerTaskAction('cleanup', (id, body) =>
    app.runtime.cleanup(id, {
      force: !!body.force,
      deleteBranch: !!body.deleteBranch,
      forceDeleteBranch: !!body.forceDeleteBranch,
    }),
  )
  registerTaskAction('archive', (id) => app.runtime.archive(id))
  registerTaskAction('unarchive', (id) => app.runtime.unarchive(id))
  registerTaskAction('criteria', (id, body) =>
    app.runtime.setCriterionChecked(id, String(body.text || ''), body.checked === true),
  )
  registerTaskAction('pin', (id, body) => app.runtime.setTaskPinned(id, body.pinned === true))
  registerTaskAction('timer', (id, body) => {
    const action = String(body.action || '')
    if (action === 'start') return app.runtime.startTaskTimer(id)
    if (action === 'stop') return app.runtime.stopTaskTimer(id)
    throw new TaskError('action 只能是 start 或 stop', 400)
  })
  registerTaskAction('meta', (id, body) => {
    app.runtime.updateTaskMeta(id, pickTaskMetaPatch(body))
  })
  registerTaskAction('delete', (id) => app.runtime.delete(id))

  router.add('task/open', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const target = body.target === 'explorer' || body.target === 'terminal' || body.target === 'editor' ? body.target : 'explorer'
      const result = await app.runtime.openWorktree(String(body.id || ''), target, body.editor ? String(body.editor) : undefined)
      sendJson(res, 200, { ok: true, ...result })
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('task/sync', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const mode = body.mode === 'rebase' ? 'rebase' : 'merge'
      const result = await app.runtime.syncBaseline(String(body.id || ''), { mode })
      router.emitChange('task-sync')
      sendJson(res, 200, result)
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('task/push', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const result = await app.runtime.pushTask(String(body.id || ''), {
        remote: body.remote ? String(body.remote) : undefined,
        forceWithLease: !!body.forceWithLease,
      })
      sendJson(res, 200, { ok: true, ...result })
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('task/pr', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const result = await app.runtime.createTaskPr(String(body.id || ''), {
        title: body.title ? String(body.title) : undefined,
        body: typeof body.body === 'string' ? body.body : undefined,
        draft: !!body.draft,
        remote: body.remote ? String(body.remote) : undefined,
      })
      sendJson(res, 200, { ok: true, ...result })
    } catch (error) {
      sendTaskError(res, error)
    }
  })
}
