import { App } from '../app.js'
import { TaskError } from '../runtime.js'
import { TaskMetaPatch } from '../store.js'
import { cleanJson, formatProjectBrief, formatTaskBrief, toolOutputDef } from './format.js'
import { ACT_PARAMETERS, PUBLISH_PARAMETERS } from './schemas.js'

function buildToolMetaPatch(args: any): TaskMetaPatch {
  const patch: TaskMetaPatch = {}
  for (const key of ['tags', 'priority', 'notes'] as const) {
    if (Object.prototype.hasOwnProperty.call(args, key) && args[key] !== undefined) patch[key] = args[key]
  }
  if (Object.prototype.hasOwnProperty.call(args, 'depends_on') && args.depends_on !== undefined) patch.dependsOn = args.depends_on
  if (Object.prototype.hasOwnProperty.call(args, 'due_at') && args.due_at !== undefined) patch.dueAt = args.due_at
  if (Object.prototype.hasOwnProperty.call(args, 'estimate') && args.estimate !== undefined) patch.estimate = args.estimate
  return patch
}

async function executeAct(app: App, id: string, action: string, args: any) {
  const wrap = async (taskPromise: Promise<any> | any) => cleanJson({ ok: true, task: formatTaskBrief(await app.runtime.view(await taskPromise)) })

  switch (action) {
    case 'checkout':
      return wrap(app.runtime.checkout(id))
    case 'back':
      return wrap(app.runtime.back(id))
    case 'pin':
    case 'unpin':
      return wrap(app.runtime.setTaskPinned(id, action === 'pin'))
    case 'meta':
      return wrap(app.runtime.updateTaskMeta(id, buildToolMetaPatch(args)))
    case 'merge-preflight':
      return cleanJson({ ok: true, preflight: await app.runtime.mergePreflight(id, { switchToBase: args.switch_to_base === true }) })
    case 'merge': {
      const opts: any = {
        switchToBase: args.switch_to_base === true,
        restoreAfter: args.restore_after !== undefined ? args.restore_after === true : args.restore_to !== false,
        dirtyStrategy: args.dirty_strategy === 'stash' ? 'stash' : 'refuse',
        expectedTip: args.expected_tip ? String(args.expected_tip) : undefined,
        expectedBase: args.expected_base ? String(args.expected_base) : undefined,
      }
      if (!opts.expectedTip || !opts.expectedBase) {
        const pf = await app.runtime.mergePreflight(id, { switchToBase: opts.switchToBase })
        const hard = pf.blockers.filter((b) => b.code !== 'dirty-blocks-switch')
        if (hard.length) throw new TaskError(hard.map((b) => b.message).join('；'), 409, hard[0]!.code)
        if (pf.blockers.some((b) => b.code === 'dirty-blocks-switch') && opts.dirtyStrategy !== 'stash') {
          throw new TaskError(pf.blockers.find((b) => b.code === 'dirty-blocks-switch')!.message, 409, 'dirty-blocks-switch')
        }
        opts.expectedTip = opts.expectedTip || pf.tipSha
        opts.expectedBase = opts.expectedBase || pf.baseSha
      }
      return wrap(app.runtime.merge(id, opts))
    }
    case 'cleanup':
      return wrap(
        app.runtime.cleanup(id, {
          force: !!args.force,
          deleteBranch: !!args.delete_branch,
          forceDeleteBranch: !!args.force_delete_branch,
        }),
      )
    case 'archive':
      return wrap(app.runtime.archive(id))
    case 'unarchive':
      return wrap(app.runtime.unarchive(id))
    case 'timer': {
      const timerAction = String(args.timer_action || '')
      if (timerAction !== 'start' && timerAction !== 'stop') throw new TaskError('timer_action 只能是 start 或 stop', 400)
      return wrap(timerAction === 'start' ? app.runtime.startTaskTimer(id) : app.runtime.stopTaskTimer(id))
    }
    case 'delete':
      await app.runtime.delete(id)
      return cleanJson({ ok: true })
    default:
      return cleanJson({ ok: false, error: `unknown action ${action}` })
  }
}

export function registerTools(app: App): () => void {
  return app.ctx.inject(['tools'], (host: any) => {
    const tools = host.tools as { register(def: any, opts?: any): () => void }
    const offs: Array<() => void> = []
    const reg = (def: any) => offs.push(tools.register(def, { when: () => true }))

    reg({
      name: 'worktree_publish',
      description:
        'Publish a git-worktree task: create a worktree + task branch from a base branch in the target repo, record it on the workbench board. Pass project_id to pin it to a registered project (inherits repo path and default base branch); otherwise the repo is auto-registered. Pass parent_id to derive a follow-up task from an already-merged task (the predecessor must be merged into the base). The user (or the workbench) binds a DSH session to the worktree; the session does the actual development.',
      output: toolOutputDef(),
      parameters: PUBLISH_PARAMETERS,
      async execute(args: any) {
        try {
          if (!args.project_id && !args.repository) return cleanJson({ ok: false, error: 'project_id 或 repository 至少提供一个' })
          const task = await app.runtime.publish({
            projectId: args.project_id ? String(args.project_id) : undefined,
            repoPath: args.repository ? String(args.repository) : undefined,
            baseBranch: args.base_branch ? String(args.base_branch) : undefined,
            title: String(args.title || ''),
            description: String(args.task || ''),
            branchName: args.branch_name ? String(args.branch_name) : undefined,
            parentId: args.parent_id ? String(args.parent_id) : undefined,
            carryLeftover: args.carry_leftover === true,
            start: args.start === false ? false : true,
            acceptanceCriteria: Array.isArray(args.acceptance_criteria) ? args.acceptance_criteria.map(String) : undefined,
            tags: Array.isArray(args.tags) ? args.tags.map(String) : undefined,
            priority: args.priority !== undefined ? String(args.priority) : undefined,
            dueAt: args.due_at !== undefined ? args.due_at : undefined,
            estimate: args.estimate !== undefined ? args.estimate : undefined,
          })
          return cleanJson({
            ok: true,
            taskId: task.id,
            projectId: task.projectId,
            parentId: task.parentId || null,
            worktreePath: task.worktreePath,
            branch: task.branch,
            baseBranch: task.baseBranch,
            note: '任务已上工作台；工作台打开时会自动创建绑定该 worktree 的会话并开始开发。',
          })
        } catch (error) {
          return cleanJson({ ok: false, error: error instanceof Error ? error.message : String(error) })
        }
      },
    })

    reg({
      name: 'worktree_projects',
      description: 'List registered worktree projects (target repos) with their default base branch and task counts.',
      output: toolOutputDef(),
      parameters: { type: 'object', properties: {} },
      async execute() {
        const views = await app.runtime.projectViews()
        return cleanJson({ projects: views.map(formatProjectBrief) })
      },
    })

    reg({
      name: 'worktree_tasks',
      description: 'List published worktree tasks with their git-derived status (ahead commits, dirty state, review/merged state).',
      output: toolOutputDef(),
      parameters: { type: 'object', properties: {} },
      async execute() {
        const views = await app.runtime.views()
        return cleanJson({ tasks: views.map(formatTaskBrief) })
      },
    })

    reg({
      name: 'worktree_act',
      description:
        'Act on a worktree task: checkout (switch the main repo to the task branch for acceptance), back (switch back to the recorded original branch), merge (merge --no-ff into the base branch), cleanup (remove the worktree, optionally delete the branch), archive (hide a merged/cleaned task from the board default list), unarchive (restore it), pin/unpin (pin the task to the top of the rail), timer (start or stop the manual work timer), delete (remove the record).',
      output: toolOutputDef(),
      parameters: ACT_PARAMETERS,
      async execute(args: any) {
        try {
          return await executeAct(app, String(args.id || ''), String(args.action || ''), args)
        } catch (error) {
          return cleanJson({ ok: false, error: error instanceof TaskError || error instanceof Error ? error.message : String(error) })
        }
      },
    })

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
