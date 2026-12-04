import { App } from '../../app.js'
import { absPath } from '../../runtime/types.js'
import { HttpRouter, queryParam, readJson, sendJson, sendTaskError } from '../core.js'

export function registerProjectRoutes(router: HttpRouter, app: App): void {
  router.add('projects', 'GET', async (req, res) => {
    router.requireToken(req)
    const includeArchived = queryParam(req, 'includeArchived') === '1'
    sendJson(res, 200, { projects: await app.runtime.projectViews({ includeArchived }) })
  })

  router.add('projects/add', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const wanted = body.repoPath ? absPath(String(body.repoPath)) : ''
      const already = wanted ? app.store.findProjectByRepo(wanted) : undefined
      const project = await app.runtime.addProject({
        repoPath: String(body.repoPath || ''),
        name: body.name ? String(body.name) : undefined,
        baseBranch: body.baseBranch ? String(body.baseBranch) : undefined,
        dirName: body.dirName ? String(body.dirName) : undefined,
        branchPrefix: body.branchPrefix ? String(body.branchPrefix) : undefined,
      })
      sendJson(res, 200, { project, existing: !!already })
    } catch (error) {
      sendTaskError(res, error, false)
    }
  })

  router.add('projects/update', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const project = await app.runtime.updateProject(String(body.id || ''), {
        name: body.name === undefined ? undefined : String(body.name),
        baseBranch: body.baseBranch === undefined ? undefined : String(body.baseBranch),
        dirName: body.dirName === undefined ? undefined : String(body.dirName),
        branchPrefix: body.branchPrefix === undefined ? undefined : String(body.branchPrefix),
        mergeGate: body.mergeGate === undefined ? undefined : (String(body.mergeGate) as 'off' | 'criteria' | 'verify' | 'both'),
        copyFiles: body.copyFiles === undefined ? undefined : (Array.isArray(body.copyFiles) ? body.copyFiles.map(String) : String(body.copyFiles)),
        setupCommand: body.setupCommand === undefined ? undefined : String(body.setupCommand),
        verifyCommand: body.verifyCommand === undefined ? undefined : String(body.verifyCommand),
      })
      router.emitChange('project-update')
      sendJson(res, 200, { project })
    } catch (error) {
      sendTaskError(res, error, false)
    }
  })

  router.add('projects/delete', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const result = await app.runtime.deleteProject(String(body.id || ''), {
        withTasks: !!body.withTasks,
        withWorktrees: body.withWorktrees === undefined ? true : !!body.withWorktrees,
      })
      router.emitChange('project-delete')
      sendJson(res, 200, result)
    } catch (error) {
      sendTaskError(res, error, false)
    }
  })

  router.add('projects/cleanup-merged', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const result = await app.runtime.cleanupMergedTasks(String(body.id || ''), {
        deleteBranch: !!body.deleteBranch,
      })
      router.emitChange('project-cleanup-merged')
      sendJson(res, 200, result)
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('projects/orphans', 'GET', async (req, res) => {
    router.requireToken(req)
    try {
      const orphans = await app.runtime.scanOrphanWorktrees(queryParam(req, 'id'))
      sendJson(res, 200, { orphans })
    } catch (error) {
      sendTaskError(res, error)
    }
  })

  router.add('projects/prune-orphans', 'POST', async (req, res) => {
    router.requireToken(req)
    const body = await readJson(req)
    try {
      const result = await app.runtime.pruneOrphanWorktrees(String(body.id || ''))
      router.emitChange('project-prune-orphans')
      sendJson(res, 200, result)
    } catch (error) {
      sendTaskError(res, error)
    }
  })
}
