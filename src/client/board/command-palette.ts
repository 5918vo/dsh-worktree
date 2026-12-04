import { React, h } from '../ui'
import type { ProjectView, TaskView } from '../../models'
import { boardBranch, boardStatus, boardStatusLabel, type BoardTheme } from '../model'
import { useDialogFocus } from '../dialog-focus'
import type { BoardViewMode } from './command-bar'

export interface CommandPaletteProps {
  t: any
  views: ProjectView[]
  viewMode: BoardViewMode
  theme: BoardTheme
  showArchived: boolean
  runningOf: (task: any) => boolean
  onClose: () => void
  onSelectTask: (taskId: string, projectId: string) => void
  onSelectProject: (projectId: string) => void
  onPublish: () => void
  onAddProject: () => void
  onViewMode: (mode: BoardViewMode) => void
  onToggleTheme: () => void
  onToggleArchived: () => void
}

interface PaletteItem {
  id: string
  group: string
  title: string
  sub?: string
  badge?: string
  tone?: string
  run: () => void
}

/**
 * Keyboard-first Command Palette (Ctrl/Cmd+K): jump to any task, project,
 * workspace lens (Topology / Focus / Matrix), or run actions instantly.
 */
export function CommandPalette(props: CommandPaletteProps) {
  const { t } = props
  const isZh = String(t.publish || '').includes('发布')
  const [query, setQuery] = React.useState('')
  const [cursor, setCursor] = React.useState(0)
  const rootRef = React.useRef(null as any)
  const inputRef = React.useRef(null as any)
  const busyRef = React.useRef(false)

  useDialogFocus({ rootRef, initialRef: inputRef, busyRef, onClose: props.onClose })

  const items: PaletteItem[] = React.useMemo(() => {
    const out: PaletteItem[] = []
    const q = query.trim().toLowerCase()
    const match = (...parts: Array<string | undefined>) =>
      !q || parts.some((p) => p && p.toLowerCase().includes(q))

    const actionsGroup = isZh ? '快捷命令' : 'Commands'
    const commands: PaletteItem[] = [
      {
        id: 'cmd:publish',
        group: actionsGroup,
        title: t.publish,
        sub: String(t.boardPublishShortcut || ''),
        badge: 'N',
        run: () => {
          props.onClose()
          props.onPublish()
        },
      },
      {
        id: 'cmd:lens-topology',
        group: actionsGroup,
        title: isZh ? '切换到分支拓扑画布（Topology）' : 'Switch to Git Worktree Topology',
        sub: '1',
        badge: 'LENS',
        run: () => {
          props.onViewMode('topology')
          props.onClose()
        },
      },
      {
        id: 'cmd:lens-focus',
        group: actionsGroup,
        title: isZh ? '切换到双屏驾驶舱（Focus）' : 'Switch to Focus Dual-Pane Cockpit',
        sub: '2',
        badge: 'LENS',
        run: () => {
          props.onViewMode('focus')
          props.onClose()
        },
      },
      {
        id: 'cmd:lens-matrix',
        group: actionsGroup,
        title: isZh ? '切换到高速分诊矩阵（Matrix）' : 'Switch to Operations Matrix',
        sub: '3',
        badge: 'LENS',
        run: () => {
          props.onViewMode('matrix')
          props.onClose()
        },
      },
      {
        id: 'cmd:add-project',
        group: actionsGroup,
        title: t.addProject,
        run: () => {
          props.onClose()
          props.onAddProject()
        },
      },
      {
        id: 'cmd:theme',
        group: actionsGroup,
        title: props.theme === 'dark' ? t.boardThemeLight : t.boardThemeDark,
        run: () => {
          props.onToggleTheme()
          props.onClose()
        },
      },
      {
        id: 'cmd:archived',
        group: actionsGroup,
        title: props.showArchived ? t.hideArchived : t.showArchived,
        run: () => {
          props.onToggleArchived()
          props.onClose()
        },
      },
    ]
    for (const cmd of commands) {
      if (match(cmd.title, cmd.sub, cmd.group)) out.push(cmd)
    }

    const tasksGroup = isZh ? '任务' : 'Tasks'
    for (const view of props.views) {
      for (const tv of view.tasks as TaskView[]) {
        const st = boardStatus(tv.snapshot.status, props.runningOf(tv.task))
        const label = boardStatusLabel(t, st)
        if (!match(tv.task.title, tv.task.branch, view.project.name, label, (tv.task.tags || []).join(' '))) continue
        out.push({
          id: 'task:' + tv.task.id,
          group: tasksGroup,
          title: tv.task.title,
          sub: `${view.project.name} · ${boardBranch(tv.task.branch)}`,
          badge: label,
          tone: st.chip,
          run: () => {
            props.onSelectTask(tv.task.id, view.project.id)
            props.onClose()
          },
        })
      }
    }

    const projectsGroup = isZh ? '项目' : 'Projects'
    for (const view of props.views) {
      if (!match(view.project.name, view.project.repoPath)) continue
      out.push({
        id: 'proj:' + view.project.id,
        group: projectsGroup,
        title: view.project.name,
        sub: view.project.repoPath,
        badge: String(view.tasks.length),
        run: () => {
          props.onSelectProject(view.project.id)
          props.onClose()
        },
      })
    }

    return out.slice(0, 40)
  }, [query, props.views, props.viewMode, props.theme, props.showArchived])

  React.useEffect(() => {
    setCursor(0)
  }, [query])

  const clamped = items.length ? Math.min(cursor, items.length - 1) : 0

  const onKeyDown = (e: any) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setCursor((c: number) => (items.length ? (c + 1) % items.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setCursor((c: number) => (items.length ? (c - 1 + items.length) % items.length : 0))
    } else if (e.key === 'Enter' && items[clamped]) {
      e.preventDefault()
      items[clamped].run()
    }
  }

  return h(
    'div',
    {
      className: 'dshwd-modal-backdrop dshwd-palette-backdrop',
      onMouseDown: (e: any) => {
        if (e.target === e.currentTarget) props.onClose()
      },
    },
    h(
      'div',
      {
        ref: rootRef,
        className: 'dshwd-palette',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': isZh ? '命令面板' : 'Command Palette',
        tabIndex: -1,
        onKeyDown,
      },
      h(
        'div',
        { className: 'dshwd-palette-head' },
        h('span', { className: 'dshwd-palette-ico', 'aria-hidden': 'true' }, '⌕'),
        h('input', {
          ref: inputRef,
          className: 'dshwd-palette-input',
          value: query,
          placeholder: isZh ? '输入任务名、分支、项目或命令…' : 'Type a task, branch, project, or command…',
          onInput: (e: any) => setQuery(e.target.value),
        }),
        h('kbd', { className: 'dshwd-cmd-kbd dshwd-mono' }, 'ESC'),
      ),
      h(
        'div',
        { className: 'dshwd-palette-list', role: 'listbox' },
        items.length
          ? items.map((item, idx) => {
              const showGroup = idx === 0 || items[idx - 1].group !== item.group
              return h(
                React.Fragment,
                { key: item.id },
                showGroup ? h('div', { className: 'dshwd-palette-group' }, item.group) : null,
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'option',
                    'aria-selected': idx === clamped ? 'true' : 'false',
                    className: 'dshwd-palette-item' + (idx === clamped ? ' dshwd-on' : ''),
                    onMouseEnter: () => setCursor(idx),
                    onClick: item.run,
                  },
                  h(
                    'div',
                    { className: 'dshwd-palette-item-main' },
                    h('span', { className: 'dshwd-palette-item-title' }, item.title),
                    item.sub ? h('span', { className: 'dshwd-palette-item-sub dshwd-mono' }, item.sub) : null,
                  ),
                  item.badge
                    ? h('span', { className: 'dshwd-chip dshwd-chip-sm' + (item.tone ? ' dshwd-' + item.tone : '') }, item.badge)
                    : null,
                ),
              )
            })
          : h('div', { className: 'dshwd-palette-empty' }, t.boardNoMatches),
      ),
      h(
        'div',
        { className: 'dshwd-palette-foot' },
        h('span', null, '↑↓ ' + (isZh ? '选择' : 'Navigate')),
        h('span', null, '↵ ' + (isZh ? '执行' : 'Open')),
        h('span', null, 'ESC ' + t.close),
      ),
    ),
  )
}
