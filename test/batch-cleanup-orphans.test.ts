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

test('cleanupMerged cleans merged tasks and skips unmerged ones', async () => {
  const root = await fs.mkdtemp(join(tmpdir(), 'dshw-batch-'))
  const repo = join(root, 'repo')
  const store = new Store(join(root, 'state'))
  try {
    await fs.mkdir(repo, { recursive: true })
    await initRepo(repo)
    await store.load()
    const runtime = new Runtime({ store, config: { dirName: join(root, 'wts'), branchPrefix: 'dsh-wt/', gitPath: 'git' } })
    const project = await runtime.addProject({ repoPath: repo })

    const t1 = await runtime.publish({ projectId: project.id, title: 'Merged 1', description: 'd', autoBind: false })
    const t2 = await runtime.publish({ projectId: project.id, title: 'Open 2', description: 'd', autoBind: false })

    await fs.writeFile(join(t1.worktreePath, 'm1.txt'), 'ok\n')
    git(t1.worktreePath, ['add', 'm1.txt'])
    git(t1.worktreePath, ['commit', '-m', 'm1'])
    const pf = await runtime.mergePreflight(t1.id, { switchToBase: true })
    await runtime.merge(t1.id, { switchToBase: true, expectedTip: pf.tipSha || undefined, expectedBase: pf.baseSha || undefined })

    const res = await runtime.cleanupMerged(project.id)
    assert.deepEqual(res.cleaned, [t1.id])
    assert.deepEqual(res.skipped, [])
    assert.ok(store.getTask(t1.id)?.cleanedAt)
    assert.equal(store.getTask(t2.id)?.cleanedAt, undefined)
  } finally {
    store.dispose()
    await store.flush()
    await rmrf(root)
  }
})

test('scanOrphans detects untracked git worktrees and pruneOrphans removes them', async () => {
  const root = await fs.mkdtemp(join(tmpdir(), 'dshw-orphan-'))
  const repo = join(root, 'repo')
  const orphanPath = join(root, 'orphan-wt')
  const store = new Store(join(root, 'state'))
  try {
    await fs.mkdir(repo, { recursive: true })
    await initRepo(repo)
    await store.load()
    const runtime = new Runtime({ store, config: { dirName: join(root, 'wts'), branchPrefix: 'dsh-wt/', gitPath: 'git' } })
    const project = await runtime.addProject({ repoPath: repo })

    // Create a worktree outside the ledger
    git(repo, ['worktree', 'add', '-b', 'stray-branch', orphanPath])

    const orphans = await runtime.scanOrphans(project.id)
    assert.equal(orphans.length, 1)
    assert.equal(orphans[0].branch, 'stray-branch')
    assert.equal(orphans[0].exists, true)

    const pruned = await runtime.pruneOrphans(project.id)
    assert.equal(pruned.removed.length, 1)
    assert.equal(pruned.pruned, true)
    assert.deepEqual(await runtime.scanOrphans(project.id), [])
  } finally {
    store.dispose()
    await store.flush()
    await rmrf(root)
  }
})
