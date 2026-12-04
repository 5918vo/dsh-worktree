import { h } from '../ui'
import { iconSvg } from '../icons'
import { fill } from '../markdown'
import type { ProjectView, TaskView } from '../../models'
import { boardStatus, type BoardTheme } from '../model'

export type BoardViewMode = 'topology' | 'focus' | 'matrix'

export interface CommandBarProps {
  t: any
  views: ProjectView[]
  selectedProjectId: string
  selectedTaskId: string
  viewMode: BoardViewMode
  theme: BoardTheme
  railHidden: boolean
  inspectorHidden: boolean
  runningOf: (task: any) => boolean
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
 * Unified 44px Telemetry Top Bar (zero duplicate chrome):
 * Brand LED + Project tabs + Live Fleet Pulse | [1 Topology | 2 Focus | 3 Matrix] | Cmd+K + Actions.
 */
export function CommandBar(props: CommandBarProps) {
  const { t } = props
  const isZh = String(t.publish || '').includes('发布')

  let totalTasks = 0
  let runningCount = 0
  let reviewCount = 0
  for (const v of props.views) {
    totalTasks += v.tasks.length
    for (const tv of v.tasks as TaskView[]) {
      const running = props.runningOf(tv.task)
      if (running) runningCount += 1
      if (boardStatus(tv.snapshot.status, running).key === 'review') reviewCount += 1
    }
  }

  return h(
    'header',
    { className: 'dshwd-tbar', role: 'banner' },
    h(
      'div',
      { className: 'dshwd-tbar-left' },
      props.viewMode === 'focus'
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
            iconSvg('panelLeft', 14),
          )
        : null,
      h(
        'div',
        { className: 'dshwd-brand' },
        h('span', { className: 'dshwd-brand-led', 'aria-hidden': 'true' }),
        h('span', null, 'WORKTREE'),
      ),
      h(
        'nav',
        { className: 'dshwd-proj-pills', 'aria-label': t.projects },
        h(
          'button',
          {
            type: 'button',
            className: 'dshwd-proj-pill' + (!props.selectedProjectId ? ' dshwd-on' : ''),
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
              className: 'dshwd-proj-pill' + (props.selectedProjectId === view.project.id ? ' dshwd-on' : ''),
              title: view.project.repoPath,
              onClick: () => props.onSelectProject(view.project.id),
            },
            h('span', { className: 'dshwd-proj-pill-name' }, view.project.name),
            h('span', { className: 'dshwd-proj-pill-n dshwd-mono' }, String(view.tasks.length)),
          ),
        ),
      ),
      runningCount > 0 || reviewCount > 0
        ? h(
            'span',
            { className: 'dshwd-fleet-pulse dshwd-mono' },
            runningCount > 0 ? h('span', { className: 'dshwd-pulse-dot', 'aria-hidden': 'true' }) : null,
            runningCount > 0 ? h('span', null, fill(t.boardRunCount, { n: runningCount })) : null,
            reviewCount > 0 ? h('span', null, fill(t.boardReviewCount, { n: reviewCount })) : null,
          )
        : null,
    ),

    h(
      'div',
      { className: 'dshwd-tbar-center' },
      h(
        'div',
        { className: 'dshwd-lens-group', role: 'tablist', 'aria-label': isZh ? '工作区视角' : 'Workspace Lens' },
        h(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': props.viewMode === 'topology' ? 'true' : 'false',
            className: 'dshwd-lens-btn' + (props.viewMode === 'topology' ? ' dshwd-on' : ''),
            onClick: () => props.onViewMode('topology'),
          },
          h('span', { className: 'dshwd-lens-k dshwd-mono' }, '1'),
          h('span', null, isZh ? '分支拓扑' : 'Topology'),
        ),
        h(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': props.viewMode === 'focus' ? 'true' : 'false',
            className: 'dshwd-lens-btn' + (props.viewMode === 'focus' ? ' dshwd-on' : ''),
            onClick: () => props.onViewMode('focus'),
          },
          h('span', { className: 'dshwd-lens-k dshwd-mono' }, '2'),
          h('span', null, isZh ? '双屏驾驶舱' : 'Focus'),
        ),
        h(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': props.viewMode === 'matrix' ? 'true' : 'false',
            className: 'dshwd-lens-btn' + (props.viewMode === 'matrix' ? ' dshwd-on' : ''),
            onClick: () => props.onViewMode('matrix'),
          },
          h('span', { className: 'dshwd-lens-k dshwd-mono' }, '3'),
          h('span', null, isZh ? '分诊矩阵' : 'Matrix'),
        ),
      ),
    ),

    h(
      'div',
      { className: 'dshwd-tbar-right' },
      h(
        'button',
        {
          type: 'button',
          className: 'dshwd-cmd-pill',
          onClick: props.onOpenPalette,
          title: t.boardSearch,
        },
        h('span', { className: 'dshwd-mono' }, '⌘K'),
        h('span', { className: 'dshwd-cmd-kbd dshwd-mono' }, isZh ? '命令' : 'CMD'),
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
        iconSvg('gridPlus', 14),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'dshwd-btn dshwd-btn-outline',
          title: String(t.boardPublishShortcut),
          onClick: props.onPublish,
        },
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
        iconSvg(props.theme === 'dark' ? 'sun' : 'moon', 14),
      ),
      props.viewMode === 'focus' && props.selectedTaskId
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
            iconSvg('panelRight', 14),
          )
        : null,
    ),
  )
}
