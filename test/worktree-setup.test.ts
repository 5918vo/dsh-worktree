import test from 'node:test'
import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { initRepo, rmrf } from './helpers/git.js'
import { Store } from '../src/store.js'
import { Runtime } from '../src/runtime.js'
import { copyProjectFiles, isSafeRelativePath, normalizeCopyFiles, runShellCommand } from '../src/runtime/setup.js'

test('normalizeCopyFiles splits, trims, dedupes and strips leading ./', () => {
  assert.deepEqual(normalizeCopyFiles('.env\n./.env.local, .env\nconfig/local.json/'), ['.env', '.env.local', 'config/local.json'])
  assert.deepEqual(normalizeCopyFiles(['a', 'a', '']), ['a'])
})

test('isSafeRelativePath blocks traversal, absolute paths and .git', () => {
  assert.equal(isSafeRelativePath('.env'), true)
  assert.equal(isSafeRelativePath('config/local.env'), true)
  assert.equal(isSafeRelativePath('../secret'), false)
  assert.equal(isSafeRelativePath('a/../../b'), false)
  assert.equal(isSafeRelativePath('/etc/passwd'), false)
  assert.equal(isSafeRelativePath('C:/windows/win.ini'), false)
  assert.equal(isSafeRelativePath('.git'), false)
  assert.equal(isSafeRelativePath('.git/config'), false)
})

test('copyProjectFiles copies existing files and skips missing or unsafe paths', async () => {
  const root = await fs.mkdtemp(join(tmpdir(), 'dshw-copy-'))
  const repo = join(root, 'repo')
  const wt = join(root, 'wt')
  try {
    await fs.mkdir(join(repo, 'sub'), { recursive: true })
    await fs.mkdir(wt, { recursive: true })
    await fs.writeFile(join(repo, '.env'), 'SECRET=1\n', 'utf8')
    await fs.writeFile(join(repo, 'sub', 'local.json'), '{"ok":true}', 'utf8')

    const res = await copyProjectFiles(repo, wt, ['.env', 'sub/local.json', 'missing.env', '../escape', '.git/HEAD'])
    assert.deepEqual(res.copied, ['.env', 'sub/local.json'])
    assert.deepEqual(res.skipped, ['missing.env', '../escape', '.git/HEAD'])
    assert.equal(await fs.readFile(join(wt, '.env'), 'utf8'), 'SECRET=1\n')
    assert.equal(await fs.readFile(join(wt, 'sub', 'local.json'), 'utf8'), '{"ok":true}')
  } finally {
    await rmrf(root)
  }
})

test('runShellCommand captures success and failure output cleanly', async () => {
  const dir = await fs.mkdtemp(join(tmpdir(), 'dshw-cmd-'))
  try {
    const ok = await runShellCommand(dir, 'node -e "console.log(\'hello-setup\')"')
    assert.equal(ok.status, 'ok')
    assert.equal(ok.exitCode, 0)
    assert.match(ok.output, /hello-setup/)

    const fail = await runShellCommand(dir, 'node -e "console.error(\'boom\'); process.exit(2)"')
    assert.equal(fail.status, 'error')
    assert.equal(fail.exitCode, 2)
    assert.match(fail.output, /boom/)
  } finally {
    await rmrf(dir)
  }
})

test('publish copies project files and runs setupCommand, and verify merge gate enforces passing HEAD', async () => {
  const root = await fs.mkdtemp(join(tmpdir(), 'dshw-setup-rt-'))
  const repo = join(root, 'repo')
  const stateDir = join(root, 'state')
  const store = new Store(stateDir)
  try {
    await fs.mkdir(repo, { recursive: true })
    await initRepo(repo)
    await fs.writeFile(join(repo, '.env'), 'TOKEN=abc\n', 'utf8')
    await store.load()
    const runtime = new Runtime({ store, config: { dirName: join(root, 'wts'), branchPrefix: 'dsh-wt/', gitPath: 'git' } })
    const project = await runtime.addProject({ repoPath: repo })
    await runtime.updateProject(project.id, {
      copyFiles: ['.env'],
      setupCommand: 'node -e "console.log(\'setup-ran\')"',
      verifyCommand: 'node -e "console.log(\'verify-ok\')"',
      mergeGate: 'verify',
    })

    const task = await runtime.publish({ projectId: project.id, title: 'Setup & Verify', description: 'd', autoBind: false })
    assert.deepEqual(task.copiedFiles, ['.env'])
    assert.equal(await fs.readFile(join(task.worktreePath, '.env'), 'utf8'), 'TOKEN=abc\n')
    assert.equal(task.setupResult?.status, 'ok')
    assert.match(task.setupResult?.output || '', /setup-ran/)

    // Make a commit in the worktree so it is mergeable
    await fs.writeFile(join(task.worktreePath, 'feat.txt'), 'hi\n', 'utf8')
    const { execFileSync } = await import('node:child_process')
    execFileSync('git', ['add', 'feat.txt'], { cwd: task.worktreePath })
    execFileSync('git', ['commit', '-m', 'add feat'], { cwd: task.worktreePath })

    // Before verify: merge preflight blocks with verify-required
    const pfBefore = await runtime.mergePreflight(task.id, { switchToBase: true })
    assert.equal(pfBefore.canMerge, false)
    assert.ok(pfBefore.blockers.some((b) => b.code === 'verify-required'))

    // Run verify: now preflight passes
    const verified = await runtime.runVerify(task.id)
    assert.equal(verified.lastVerify?.status, 'ok')
    assert.match(verified.lastVerify?.output || '', /verify-ok/)
    const pfAfter = await runtime.mergePreflight(task.id, { switchToBase: true })
    assert.equal(pfAfter.blockers.some((b) => b.code.startsWith('verify-')), false)

    // Another commit invalidates verify -> verify-stale
    await fs.writeFile(join(task.worktreePath, 'feat2.txt'), 'hi2\n', 'utf8')
    execFileSync('git', ['add', 'feat2.txt'], { cwd: task.worktreePath })
    execFileSync('git', ['commit', '-m', 'add feat2'], { cwd: task.worktreePath })
    const pfStale = await runtime.mergePreflight(task.id, { switchToBase: true })
    assert.ok(pfStale.blockers.some((b) => b.code === 'verify-stale'))
  } finally {
    store.dispose()
    await store.flush()
    await rmrf(root)
  }
})
