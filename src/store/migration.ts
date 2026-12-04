import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'
import { Project, WorktreeTask } from '../models.js'
import { readJsonSync } from './io.js'

/**
 * One repository must have one project row. Older builds could create a
 * second row when two servers had separate stores; fold those tasks into the
 * project that has the most task history.
 */
export function dedupeProjectsInMemory(projects: Map<string, Project>, tasks: Map<string, WorktreeTask>): boolean {
  const groups = new Map<string, Project[]>()
  for (const project of projects.values()) {
    const key = project.repoPath.replace(/[\\/]+$/, '').toLowerCase()
    const list = groups.get(key)
    if (list) list.push(project)
    else groups.set(key, [project])
  }
  let changed = false
  for (const list of groups.values()) {
    if (list.length < 2) continue
    const taskCount = (project: Project) => {
      let count = 0
      for (const task of tasks.values()) if (task.projectId === project.id) count += 1
      return count
    }
    list.sort((a, b) => taskCount(b) - taskCount(a) || a.createdAt - b.createdAt)
    const canonical = list[0]
    for (const duplicate of list.slice(1)) {
      for (const task of tasks.values()) {
        if (task.projectId === duplicate.id) {
          task.projectId = canonical.id
          changed = true
        }
      }
      projects.delete(duplicate.id)
      changed = true
    }
  }
  return changed
}

/**
 * Pull tasks out of stores created by older builds (profile directories or
 * a custom DSH_WORKTREE_STATE_DIR). The old files are left in place.
 */
export function migrateLegacyState(
  currentDir: string,
  projects: Map<string, Project>,
  tasks: Map<string, WorktreeTask>,
  recents: string[],
): { changed: boolean; recents: string[] } {
  const candidates = new Set<string>()
  const explicit = process.env.DSH_WORKTREE_STATE_DIR
  if (explicit) candidates.add(explicit)
  const profile = process.env.DSH_PROFILE_DIR
  if (profile) candidates.add(join(profile, 'deepseek-worktree'))
  candidates.add(join(homedir(), '.dsh', 'worktree-web'))
  const profilesDir = join(homedir(), '.dsh', 'profiles')
  try {
    for (const name of readdirSync(profilesDir)) {
      candidates.add(join(profilesDir, name, 'deepseek-worktree'))
    }
  } catch {
    /* no profiles directory */
  }
  candidates.delete(currentDir)

  let changed = false
  const nextRecents = [...recents]
  for (const dir of candidates) {
    const legacyProjects = readJsonSync<Record<string, Project>>(join(dir, 'projects.json'), {})
    const legacyTasks = readJsonSync<Record<string, WorktreeTask>>(join(dir, 'tasks.json'), {})
    const legacyRecents = readJsonSync<any>(join(dir, 'recents.json'), [])

    for (const [id, project] of Object.entries(legacyProjects)) {
      if (!projects.has(id)) {
        projects.set(id, project)
        changed = true
      }
    }
    for (const [id, task] of Object.entries(legacyTasks)) {
      const current = tasks.get(id)
      if (!current || (task.updatedAt || 0) > (current.updatedAt || 0)) {
        tasks.set(id, task)
        changed = true
      }
    }
    if (Array.isArray(legacyRecents)) {
      for (const item of legacyRecents) {
        if (typeof item === 'string' && !nextRecents.includes(item)) {
          nextRecents.push(item)
          changed = true
        }
      }
    }
  }
  return { changed, recents: changed ? nextRecents.slice(0, 10) : recents }
}
