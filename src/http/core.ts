import { App } from '../app.js'
import { TaskError } from '../runtime.js'

export const API_PREFIX = '/dsh-worktree/api'
export const BOARD_CLIENT = 'worktree-board'
const MAX_BODY = 64 * 1024

export interface RouteDef {
  kind: 'exact'
  path: string
  handler: (req: any, res: any) => void | Promise<void>
}

export type RouteHandler = (req: any, res: any) => void | Promise<void>

export function header(req: any, name: string): string | undefined {
  const v = req.headers?.[name]
  return Array.isArray(v) ? v[0] : v
}

export function queryParam(req: any, name: string): string {
  try {
    return new URL(req.url, 'http://localhost').searchParams.get(name) || ''
  } catch {
    return ''
  }
}

export function isTrustedOrigin(req: any): boolean {
  if ((header(req, 'sec-fetch-site') || '').toLowerCase() === 'cross-site') return false
  const origin = header(req, 'origin')
  if (origin === undefined) return true
  try {
    return new URL(origin).host === header(req, 'host')
  } catch {
    return false
  }
}

export function readJson(req: any): Promise<any> {
  return new Promise((resolve, reject) => {
    const type = String(header(req, 'content-type') || '').toLowerCase()
    if (!type.includes('application/json')) {
      reject(Object.assign(new Error('请求需要 application/json'), { status: 415 }))
      return
    }
    let size = 0
    const chunks: Buffer[] = []
    req.on('data', (c: Buffer) => {
      size += c.length
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('请求体过大'), { status: 413 }))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => {
      try {
        const parsed = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(Object.assign(new Error('请求体必须为 JSON 对象'), { status: 400 }))
          return
        }
        resolve(parsed)
      } catch {
        reject(Object.assign(new Error('请求体不是合法 JSON'), { status: 400 }))
      }
    })
    req.on('error', reject)
  })
}

export function sendJson(res: any, status: number, body: unknown): void {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'x-content-type-options': 'nosniff',
    'cache-control': 'no-store',
  })
  res.end(JSON.stringify(body))
}

export function sendTaskError(res: any, error: unknown, includeCode = true): void {
  if (error instanceof TaskError) {
    sendJson(res, error.status, {
      error: error.message,
      ...(includeCode && error.code ? { code: error.code } : {}),
    })
    return
  }
  sendJson(res, 500, { error: error instanceof Error ? error.message : String(error) })
}

export class HttpRouter {
  private readonly table = new Map<string, Map<string, RouteHandler>>()
  readonly sseClients = new Set<any>()

  constructor(private readonly app: App) {}

  emitChange(reason = 'mutation'): void {
    if (this.sseClients.size === 0) return
    const payload = `event: changed\ndata: ${JSON.stringify({ reason, at: Date.now() })}\n\n`
    for (const res of [...this.sseClients]) {
      try {
        res.write(payload)
      } catch {
        this.sseClients.delete(res)
      }
    }
  }

  requireToken(req: any): void {
    const token = header(req, 'x-dsh-worktree-token') || queryParam(req, 'token')
    if (!token || !this.app.tokens.has(token)) {
      throw Object.assign(new Error('工作台 token 无效或已过期'), { status: 403, code: 'bad-token' })
    }
  }

  add(path: string, method: 'GET' | 'POST', handler: RouteHandler): void {
    let methods = this.table.get(path)
    if (!methods) {
      methods = new Map()
      this.table.set(path, methods)
    }
    methods.set(method, handler)
  }

  buildRoutes(): RouteDef[] {
    const routes: RouteDef[] = []
    for (const [path, methods] of this.table) {
      routes.push({
        kind: 'exact',
        path: `${API_PREFIX}/${path}`,
        async handler(req: any, res: any) {
          try {
            if (!isTrustedOrigin(req)) return sendJson(res, 403, { error: 'untrusted-origin' })
            const fn = methods.get(req.method)
            if (!fn) return sendJson(res, 405, { error: 'method-not-allowed' })
            await fn(req, res)
          } catch (error: any) {
            sendJson(res, error?.status || 500, {
              error: error?.code || 'internal',
              message: error instanceof Error ? error.message : String(error),
            })
          }
        },
      })
    }
    return routes
  }
}
