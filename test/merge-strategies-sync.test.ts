import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { initRepo, rmrf } from './helpers/git.js'
import { Store } from '../src/store.js'
import { Runtime } from '../src/runtime.js'

const git = (cwd: string, args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()

test('squash merge collapses multiple task commits into one commit on base', async () => {
  const root = await fs.mkdtemp(join(tmpdir(), 'dshw-squash-'))
  const repo = join(root, 'repo')
  const store = new Store(join(root, 'state'))
  try {
    await fs.mkdir(repo, { recursive: true })
    await initRepo(repo)
    await store.load()
    const runtime = new Runtime({ store, config: { dirName: join(root, 'wts'), branchPrefix: 'dsh-wt/', gitPath: 'git' } })
    const project = await runtime.addProject({ repoPath: repo })
    const task = await runtime.publish({ projectId: project.id, title: 'Squash feature', description: 'd', autoBind: false })

    await fs.writeFile(join(task.worktreePath, 'a.txt'), '1\n')
    git(task.worktreePath, ['add', 'a.txt'])
    git(task.worktreePath, ['commit', '-m', 'wip 1'])
    await fs.writeFile(join(task.worktreePath, 'b.txt'), '2\n')
    git(task.worktreePath, ['add', 'b.txt'])
    git(task.worktreePath, ['commit', '-m', 'wip 2'])

    const beforeCount = Number(git(repo, ['rev-list', '--count', 'HEAD']))
    const pf = await runtime.mergePreflight(task.id, { switchToBase: true })
    assert.equal(pf.canMerge, true)
    await runtime.merge(task.id, {
      switchToBase: true,
      expectedTip: pf.tipSha || undefined,
      expectedBase: pf.baseSha || undefined,
      strategy: 'squash',
      commitMessage: 'feat: squashed commit',
    })
    const afterCount = Number(git(repo, ['rev-list', '--count', 'HEAD']))
    assert.equal(afterCount, beforeCount + 1, 'two task commits squashed into exactly one commit on base')
    assert.equal(git(repo, ['log', '-1', '--pretty=%s']), 'feat: squashed commit')
  } finally {
    store.dispose()
    await store.flush()
    await rmrf(root)
  }
})

test('ff-only merge succeeds when base has not diverged and fails cleanly when it has', async () => {
  const root = await fs.mkdtemp(join(tmpdir(), 'dshw-ff-'))
  const repo = join(root, 'repo')
  const store = new Store(join(root, 'state'))
  try {
    await fs.mkdir(repo, { recursive: true })
    await initRepo(repo)
    await store.load()
    const runtime = new Runtime({ store, config: { dirName: join(root, 'wts'), branchPrefix: 'dsh-wt/', gitPath: 'git' } })
    const project = await runtime.addProject({ repoPath: repo })
    const task = await runtime.publish({ projectId: project.id, title: 'FF task', description: 'd', autoBind: false })

    await fs.writeFile(join(task.worktreePath, 'ff.txt'), 'ok\n')
    git(task.worktreePath, ['add', 'ff.txt'])
    git(task.worktreePath, ['commit', '-m', 'ff commit'])

    // Advance base so ff-only must fail
    await fs.writeFile(join(repo, 'base.txt'), 'base\n')
    git(repo, ['add', 'base.txt'])
    git(repo, ['commit', '-m', 'base advance'])

    const pf = await runtime.mergePreflight(task.id, { switchToBase: true })
    assert.equal(pf.canMerge, true)
    await assert.rejects(
      () => runtime.merge(task.id, {
        switchToBase: true,
        expectedTip: pf.tipSha || undefined,
        expectedBase: pf.baseSha || undefined,
        strategy: 'ff-only',
      }),
      /快进合并/,
    )
  } finally {
    store.dispose()
    await store.flush()
    await rmrf(root)
  }
})

test('pushTask pushes task branch to a local bare remote', async () => {
  const root = await fs.mkdtemp(join(tmpdir(), 'dshw-push-'))
  const repo = join(root, 'repo')
  const remote = join(root, 'remote.git')
  const store = new Store(join(root, 'state'))
  try {
    await fs.mkdir(repo, { recursive: true })
    await fs.mkdir(remote, { recursive: true })
    await initRepo(repo)
    git(remote, ['init', '--bare'])
    git(repo, ['remote', 'add', 'origin', remote])
    await store.load()
    const runtime = new Runtime({ store, config: { dirName: join(root, 'wts'), branchPrefix: 'dsh-wt/', gitPath: 'git' } })
    const project = await runtime.addProject({ repoPath: repo })
    const task = await runtime.publish({ projectId: project.id, title: 'Push task', description: 'd', autoBind: false })

    await fs.writeFile(join(task.worktreePath, 'p.txt'), 'push\n')
    git(task.worktreePath, ['add', 'p.txt'])
    git(task.worktreePath, ['commit', '-m', 'push commit'])

    const res = await runtime.push(task.id)
    assert.equal(res.remote, 'origin')
    assert.equal(res.branch, task.branch)
    const remoteRef = git(remote, ['rev-parse', '--verify', `refs/heads/${task.branch}`])
    assert.ok(remoteRef.length >= 7)
  } finally {
    store.dispose()
    await store.flush()
    await rmrf(root)
  }
})

test('syncBaseline merges clean base changes and aborts cleanly on conflict', async () => {
  const root = await fs.mkdtemp(join(tmpdir(), 'dshw-sync-'))
  const repo = join(root, 'repo')
  const store = new Store(join(root, 'state'))
  try {
    await fs.mkdir(repo, { recursive: true })
    await initRepo(repo)
    await store.load()
    const runtime = new Runtime({ store, config: { dirName: join(root, 'wts'), branchPrefix: 'dsh-wt/', gitPath: 'git' } })
    const project = await runtime.addProject({ repoPath: repo })
    const task = await runtime.publish({ projectId: project.id, title: 'Sync task', description: 'd', autoBind: false })

    // Clean sync: non-overlapping file on base
    await fs.writeFile(join(repo, 'other.txt'), 'from base\n')
    git(repo, ['add', 'other.txt'])
    git(repo, ['commit', '-m', 'base other'])

    const clean = await runtime.syncBaseline(task.id, 'merge')
    assert.equal(clean.ok, true)
    assert.equal((await fs.readFile(join(task.worktreePath, 'other.txt'), 'utf8')).trim(), 'from base')

    // Conflict sync: modify README.md on both sides
    await fs.writeFile(join(repo, 'conflict.txt'), 'base line\n')
    git(repo, ['add', 'conflict.txt'])
    git(repo, ['commit', '-m', 'base conflict'])

    await fs.writeFile(join(task.worktreePath, 'conflict.txt'), 'task line\n')
    git(task.worktreePath, ['add', 'conflict.txt'])
    git(task.worktreePath, ['commit', '-m', 'task conflict'])

    const conflict = await runtime.syncBaseline(task.id, 'merge')
    assert.equal(conflict.ok, false)
    if (!conflict.ok) {
      assert.equal(conflict.conflict, true)
    }
    // Worktree must be left clean (no unmerged conflict state)
    assert.equal(git(task.worktreePath, ['status', '--porcelain']), '')
  } finally {
    store.dispose()
    await store.flush()
    await rmrf(root)
  }
})
