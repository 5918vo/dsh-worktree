import { App } from '../app.js'
import { HttpRouter } from './core.js'
import { registerSystemRoutes } from './routes/system.js'
import { registerProjectRoutes } from './routes/projects.js'
import { registerTaskRoutes } from './routes/tasks.js'

export function registerHttp(app: App): () => void {
  const router = new HttpRouter(app)
  registerSystemRoutes(router, app)
  registerProjectRoutes(router, app)
  registerTaskRoutes(router, app)

  const routes = router.buildRoutes()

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
