import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { initRepo, rmrf } from './helpers/git.js'
import { Store } from '../src/store.js'
import { Runtime } from '../src/runtime.js'
import { buildOpenSpec } from '../src/runtime/open.js'
import { bootHost } from './helpers/host.js'

const git = (cwd: string, args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()

test('squash-merged task reports merged with zero postMergeAhead, and stays merged during detached HEAD review', async () => {
  const root = await fs.mkdtemp(join(tmpdir(), 'dshw-edge-'))
  const repo = join(root, 'repo')
  const store = new Store(join(root, 'state'))
  try {
    await fs.mkdir(repo, { recursive: true })
    await initRepo(repo)
    await store.load()
    const runtime = new Runtime({ store, config: { dirName: join(root, 'wts'), branchPrefix: 'dsh-wt/', gitPath: 'git' } })
    const project = await runtime.addProject({ repoPath: repo })

    const t1 = await runtime.publish({ projectId: project.id, title: 'Squash task', description: 'd', autoBind: false })
    const t2 = await runtime.publish({ projectId: project.id, title: 'Review task', description: 'd', autoBind: false })

    await fs.writeFile(join(t1.worktreePath, 's1.txt'), 'ok\n')
    git(t1.worktreePath, ['add', 's1.txt'])
    git(t1.worktreePath, ['commit', '-m', 's1'])

    const pf = await runtime.mergePreflight(t1.id, { switchToBase: true })
    await runtime.merge(t1.id, {
      switchToBase: true,
      expectedTip: pf.tipSha || undefined,
      expectedBase: pf.baseSha || undefined,
      strategy: 'squash',
    })

    // Immediately after squash merge: merged=true, postMergeAhead=undefined
    const snap1 = await runtime.snapshot(store.getTask(t1.id)!)
    assert.equal(snap1.merged, true)
    assert.equal(snap1.status, 'merged')
    assert.equal(snap1.postMergeAhead, undefined, 'squash-merged branch must not falsely report postMergeAhead')

    // Put main repo in detached HEAD (e.g. reviewing t2) -> t1 must stay merged!
    await fs.writeFile(join(t2.worktreePath, 'r2.txt'), 'ok\n')
    git(t2.worktreePath, ['add', 'r2.txt'])
    git(t2.worktreePath, ['commit', '-m', 'r2'])
    await runtime.checkout(t2.id)

    const views = await runtime.projectViews()
    const t1View = views[0].tasks.find((v) => v.task.id === t1.id)!
    assert.equal(t1View.snapshot.merged, true, 'detached HEAD in main repo must not flip merged tasks')
    assert.equal(t1View.snapshot.status, 'merged')
  } finally {
    store.dispose()
    await store.flush()
    await rmrf(root)
  }
})

test('buildOpenSpec rejects shell metacharacters in editorCommand', () => {
  assert.throws(() => buildOpenSpec('C:/wt', 'editor', 'win32', 'code & calc.exe'), /不允许的特殊字符/)
  assert.throws(() => buildOpenSpec('/wt', 'editor', 'linux', 'code; rm -rf /'), /不允许的特殊字符/)
  assert.throws(() => buildOpenSpec('/wt', 'editor', 'darwin', '$(whoami)'), /不允许的特殊字符/)
  assert.equal(buildOpenSpec('C:/wt', 'editor', 'win32', 'cursor').command, 'cursor')
})

test('store.patchTask preserves concurrent edits from another Store instance', async () => {
  const dir = await fs.mkdtemp(join(tmpdir(), 'dshw-patch-'))
  const a = new Store(dir)
  const b = new Store(dir)
  await a.load()
  await b.load()
  try {
    a.putTask({
      id: 'p1',
      projectId: 'proj',
      title: 'T',
      description: 'd',
      repoPath: 'C:/repo',
      baseBranch: 'main',
      branch: 'b1',
      worktreePath: 'C:/wt',
      sessionId: null,
      firstPrompt: '',
      startOnBind: false,
      createdAt: 1,
      updatedAt: 1,
    })
    b.refreshTasks()
    // Process B updates notes while Process A is running a slow command
    b.updateTaskMeta('p1', { notes: 'written by B' })
    // Process A finishes and patches lastVerify atomically without clobbering B's notes
    const patched = a.patchTask('p1', (t) => {
      t.lastVerify = { status: 'ok', headSha: 'abc', command: 'npm test', exitCode: 0, output: 'ok', at: 2 }
    })
    assert.equal(patched?.notes, 'written by B')
    assert.equal(patched?.lastVerify?.status, 'ok')
  } finally {
    a.dispose()
    b.dispose()
    await a.flush()
    await b.flush()
    await rmrf(dir)
  }
})

test('SSE /events enforces token auth and broadcasts changed events on mutation', async () => {
  const root = await fs.mkdtemp(join(tmpdir(), 'dshw-sse-'))
  const host = bootHost({}, { stateDir: join(root, 'state') })
  try {
    const eventsRoute = host.routes.find((r: any) => r.path === '/dsh-worktree/api/events')
    assert.ok(eventsRoute, 'events route is registered')

    // Missing token -> 403
    let status = 0
    await eventsRoute.handler(
      { method: 'GET', url: '/dsh-worktree/api/events', headers: { host: 'localhost' }, on() {} },
      { writeHead(s: number) { status = s }, end() {}, on() {} },
    )
    assert.equal(status, 403)

    // Mint token
    const sessionRoute = host.routes.find((r: any) => r.path === '/dsh-worktree/api/session')
    let tokenBody = ''
    await sessionRoute.handler(
      { method: 'GET', url: '/dsh-worktree/api/session', headers: { host: 'localhost' } },
      { writeHead() {}, end(b: string) { tokenBody = b } },
    )
    const token = JSON.parse(tokenBody).token

    // Connect SSE
    const chunks: string[] = []
    let closeCb: (() => void) | null = null
    let sseStatus = 0
    let sseHeaders: Record<string, string> = {}
    await eventsRoute.handler(
      {
        method: 'GET',
        url: `/dsh-worktree/api/events?token=${encodeURIComponent(token)}`,
        headers: { host: 'localhost' },
        on(ev: string, cb: () => void) { if (ev === 'close') closeCb = cb },
      },
      {
        writeHead(s: number, h: Record<string, string>) { sseStatus = s; sseHeaders = h },
        write(chunk: string) { chunks.push(chunk) },
        end() {},
        on() {},
      },
    )
    assert.equal(sseStatus, 200)
    assert.match(sseHeaders['content-type'] || '', /text\/event-stream/)
    assert.ok(chunks.some((c) => c.includes(': connected')))

    // Trigger a mutation (templates/save) -> SSE receives `event: changed`
    const saveRoute = host.routes.find((r: any) => r.path === '/dsh-worktree/api/templates/save')
    const payload = Buffer.from(JSON.stringify({ name: 'T1', title: 'hi' }), 'utf8')
    let saveStatus = 0
    await saveRoute.handler(
      {
        method: 'POST',
        url: '/dsh-worktree/api/templates/save',
        headers: { host: 'localhost', 'content-type': 'application/json', 'x-dsh-worktree-token': token },
        on(ev: string, cb: (arg?: any) => void) {
          if (ev === 'data') cb(payload)
          if (ev === 'end') cb()
        },
      },
      { writeHead(s: number) { saveStatus = s }, end() {} },
    )
    assert.equal(saveStatus, 200)
    assert.ok(chunks.some((c) => c.includes('event: changed') && c.includes('templates/save')))
    if (closeCb) (closeCb as () => void)()
  } finally {
    host.app.store.dispose()
    await host.app.store.flush()
    await rmrf(root)
  }
})
