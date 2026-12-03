import { h } from '../ui'
import type { ProjectView } from '../../models'
import type { BoardTheme } from '../model'

export type BoardViewMode = 'split' | 'kanban'

export interface CommandBarProps {
  t: any
  views: ProjectView[]
  selectedProjectId: string
  selectedTaskId: string
  viewMode: BoardViewMode
  theme: BoardTheme
  railHidden: boolean
  inspectorHidden: boolean
  attentionTotal: number
  onViewMode: (mode: BoardViewMode) => void
  onSelectProject: (projectId: string) => void
  onClearProject: () => void
  onOpenPalette: () => void
  onPublish: () => void
  onAddProject: () => void
  onToggleTheme: () => void
  onToggleRail: () => void
  onToggleInspector: () => void
}

/**
 * Global Command Deck top bar: brand mark, quick project pills,
 * Cmd/Ctrl+K command trigger, Split/Kanban mode toggle, and primary actions.
 */
export function CommandBar(props: CommandBarProps) {
  const { t } = props
  const totalTasks = props.views.reduce((sum, v) => sum + v.tasks.length, 0)
  const isZh = String(t.publish || '').includes('发布')

  return h(
    'header',
    { className: 'dshwd-cmdbar', role: 'banner' },
    h(
      'div',
      { className: 'dshwd-cmdbar-left' },
      props.viewMode === 'split'
        ? h(
            'button',
            {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-ghost dshwd-cmd-icon-btn',
              title: t.boardCollapseLeft,
              'aria-label': t.boardCollapseLeft,
              'aria-expanded': props.railHidden ? 'false' : 'true',
              onClick: props.onToggleRail,
            },
            '◧',
          )
        : null,
      h(
        'div',
        { className: 'dshwd-cmd-brand' },
        h('span', { className: 'dshwd-logo-mark' }, 'W'),
        h('span', { className: 'dshwd-cmd-brand-name' }, 'Worktree'),
        h('span', { className: 'dshwd-cmd-ver dshwd-mono' }, '2.0'),
      ),
      h(
        'nav',
        { className: 'dshwd-proj-pills', 'aria-label': t.projects },
        h(
          'button',
          {
            type: 'button',
            className: 'dshwd-proj-pill' + (!props.selectedProjectId && !props.selectedTaskId ? ' dshwd-on' : ''),
            onClick: props.onClearProject,
          },
          h('span', null, t.all),
          h('span', { className: 'dshwd-proj-pill-n dshwd-mono' }, String(totalTasks)),
        ),
        props.views.slice(0, 5).map((view) =>
          h(
            'button',
            {
              key: view.project.id,
              type: 'button',
              className: 'dshwd-proj-pill' + (props.selectedProjectId === view.project.id && !props.selectedTaskId ? ' dshwd-on' : ''),
              title: view.project.repoPath,
              onClick: () => props.onSelectProject(view.project.id),
            },
            h('span', { className: 'dshwd-proj-pill-name' }, view.project.name),
            h('span', { className: 'dshwd-proj-pill-n dshwd-mono' }, String(view.tasks.length)),
          ),
        ),
      ),
    ),

    h(
      'div',
      { className: 'dshwd-cmdbar-center' },
      h(
        'button',
        {
          type: 'button',
          className: 'dshwd-cmd-trigger',
          onClick: props.onOpenPalette,
          title: t.boardSearch,
        },
        h('span', { className: 'dshwd-cmd-trigger-ico', 'aria-hidden': 'true' }, '⌕'),
        h('span', { className: 'dshwd-cmd-trigger-text' }, isZh ? '搜索任务、项目或执行命令…' : 'Search tasks, projects or commands…'),
        h('kbd', { className: 'dshwd-cmd-kbd dshwd-mono' }, '⌘K'),
      ),
    ),

    h(
      'div',
      { className: 'dshwd-cmdbar-right' },
      h(
        'div',
        { className: 'dshwd-mode-switch', role: 'group', 'aria-label': isZh ? '视图模式' : 'View mode' },
        h(
          'button',
          {
            type: 'button',
            className: 'dshwd-mode-btn' + (props.viewMode === 'split' ? ' dshwd-on' : ''),
            'aria-pressed': props.viewMode === 'split' ? 'true' : 'false',
            onClick: () => props.onViewMode('split'),
          },
          isZh ? '工作台' : 'Split',
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dshwd-mode-btn' + (props.viewMode === 'kanban' ? ' dshwd-on' : ''),
            'aria-pressed': props.viewMode === 'kanban' ? 'true' : 'false',
            onClick: () => props.onViewMode('kanban'),
          },
          isZh ? '看板' : 'Board',
        ),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'dshwd-btn dshwd-btn-ghost dshwd-cmd-icon-btn',
          title: t.addProject,
          'aria-label': t.addProject,
          onClick: props.onAddProject,
        },
        '⊞',
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'dshwd-btn dshwd-btn-cta dshwd-cmd-publish',
          title: String(t.boardPublishShortcut),
          onClick: props.onPublish,
        },
        '+ ',
        t.publish,
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'dshwd-btn dshwd-btn-ghost dshwd-cmd-icon-btn',
          title: props.theme === 'dark' ? t.boardThemeLight : t.boardThemeDark,
          'aria-label': props.theme === 'dark' ? t.boardThemeLight : t.boardThemeDark,
          onClick: props.onToggleTheme,
        },
        props.theme === 'dark' ? '☀' : '☾',
      ),
      props.viewMode === 'split' && props.selectedTaskId
        ? h(
            'button',
            {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-ghost dshwd-cmd-icon-btn',
              title: t.boardCollapseRight,
              'aria-label': t.boardInspector,
              'aria-expanded': props.inspectorHidden ? 'false' : 'true',
              onClick: props.onToggleInspector,
            },
            '◨',
          )
        : null,
    ),
  )
}
