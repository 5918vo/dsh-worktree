import { randomBytes } from 'node:crypto'
import { App } from '../../app.js'
import { BOARD_CLIENT, HttpRouter, queryParam, readJson, sendJson, sendTaskError } from '../core.js'

export function registerSystemRoutes(router: HttpRouter, app: App): void {
  const mintBoardToken = (clientId: string, res: any) => {
    if (clientId !== BOARD_CLIENT) return sendJson(res, 403, { error: 'unknown client' })
    const token = randomBytes(24).toString('hex')
    app.tokens.set(token, clientId)
    sendJson(res, 200, { token })
  }

  router.add('session', 'POST', async (req, res) => {
    const body = await readJson(req)
    mintBoardToken(String(body.sessionId || BOARD_CLIENT), res)
  })

  // Compatibility: hosts that prefetch a panel endpoint with GET should not get 405.
  router.add('session', 'GET', async (req, res) => {
    mintBoardToken(queryParam(req, 'sessionId') || BOARD_CLIENT, res)
  })

  router.add('config', 'GET', async (_req, res) => {
    sendJson(res, 200, { config: app.config, environment: await app.runtime.environment() })
  })

  router.add('events', 'GET', async (req, res) => {
    router.requireToken(req)
    res.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
    })
    res.write(': connected\n\n')
    router.sseClients.add(res)
    const keepalive = setInterval(() => {
      try { res.write(': ping\n\n') } catch { router.sseClients.delete(res) }
    }, 25_000)
    keepalive.unref?.()
    const cleanup = () => {
      clearInterval(keepalive)
      router.sseClients.delete(res)
    }
    req.on?.('close', cleanup)
    res.on?.('close', cleanup)
  })

  // Recents reveal absolute paths from this machine, so they require the board token.
  router.add('recents', 'GET', async (req, res) => {
    router.requireToken(req)
    sendJson(res, 200, { dirs: app.store.listRecents() })
  })

  router.add('recents/clear', 'POST', async (req, res) => {
    router.requireToken(req)
    app.store.clearRecents()
    sendJson(res, 200, { ok: true })
  })

  router.add('acceptance-criteria', 'GET', async (_req, res) => {
    sendJson(res, 200, { items: app.runtime.listAcceptanceCriteria() })
  })

  router.add('acceptance-criteria/add', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const items = app.runtime.addAcceptanceCriteria(
        Array.isArray(body.items) ? body.items.map(String) : [String(body.text || '')],
      )
      sendJson(res, 200, { items })
    } catch (error) {
      sendJson(res, 400, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  router.add('acceptance-criteria/delete', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      sendJson(res, 200, { items: app.runtime.removeAcceptanceCriterion(String(body.text || '')) })
    } catch (error) {
      sendJson(res, 400, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  router.add('acceptance-criteria/set', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      sendJson(res, 200, {
        items: app.runtime.setAcceptanceCriteria(Array.isArray(body.items) ? body.items.map(String) : []),
      })
    } catch (error) {
      sendJson(res, 400, { error: error instanceof Error ? error.message : String(error) })
    }
  })

  router.add('templates', 'GET', async (_req, res) => {
    sendJson(res, 200, { templates: app.runtime.listTaskTemplates() })
  })

  router.add('templates/save', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const templates = app.runtime.saveTaskTemplate({
        id: body.id === undefined ? undefined : String(body.id),
        name: String(body.name || ''),
        title: body.title === undefined ? undefined : String(body.title),
        description: body.description === undefined ? undefined : String(body.description),
        criteria: Array.isArray(body.criteria) ? body.criteria.map(String) : undefined,
      })
      router.emitChange('templates/save')
      sendJson(res, 200, { templates })
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('templates/delete', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    const templates = app.runtime.deleteTaskTemplate(String(body.id || ''))
    router.emitChange('templates/delete')
    sendJson(res, 200, { templates })
  })

  router.add('branches', 'GET', async (req, res) => {
    const dir = queryParam(req, 'path')
    if (!dir) return sendJson(res, 400, { error: 'path required' })
    try {
      sendJson(res, 200, await app.runtime.branches(dir))
    } catch (error) {
      sendJson(res, 400, { error: error instanceof Error ? error.message : String(error) })
    }
  })
}
