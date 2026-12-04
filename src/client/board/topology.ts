import { h } from '../ui'
import { iconSvg } from '../icons'
import type { ProjectView, TaskView } from '../../models'
import { boardBranch, boardStatus, boardStatusLabel, criteria, criteriaProgress } from '../model'
import { dueStateOf, parseEstimate } from '../../task-meta'
import { isWorkTiming } from '../../task-timer'
import { workTotalText } from '../work-format'
import { fill } from '../markdown'
import { pendingLabel } from '../status'

export interface TopologyViewProps {
  t: any
  views: ProjectView[]
  selectedProjectId: string
  runningOf: (task: any) => boolean
  pendingOf: (task: any) => string
  onSelectTask: (taskId: string, projectId: string) => void
  onSelectProject: (projectId: string) => void
  onPublish: (projectId?: string) => void
  onAcceptance?: (taskId: string, projectId: string) => void
}

/**
 * Domain-native Git Worktree Topology Canvas:
 * Renders each repository's base trunk line with live SVG cubic Bézier forks
 * for every active worktree branch, commit beads, agent pulse rings, and status telemetry.
 */
export function TopologyView(props: TopologyViewProps) {
  const { t } = props
  const isZh = String(t.publish || '').includes('发布')
  const repos = props.selectedProjectId
    ? props.views.filter((v) => v.project.id === props.selectedProjectId)
    : props.views

  if (!repos.length) {
    return h(
      'main',
      { className: 'dshwd-topo-wrap' },
      h(
        'div',
        { className: 'dshwd-empty' },
        h('div', { className: 'dshwd-empty-title' }, t.noProjects),
        h('div', { className: 'dshwd-hint' }, t.noProjectsHint),
      ),
    )
  }

  return h(
    'main',
    { className: 'dshwd-topo-wrap', 'aria-label': isZh ? 'Git Worktree 分支拓扑' : 'Git Worktree Topology' },
    h(
      'div',
      { className: 'dshwd-topo-head' },
      h(
        'div',
        null,
        h('h1', { className: 'dshwd-topo-title' }, isZh ? '并行分支拓扑指挥台' : 'Parallel Worktree Topology'),
      ),
      h(
        'div',
        { className: 'dshwd-topo-legend dshwd-mono' },
        h('span', { className: 'dshwd-topo-leg' }, h('span', { className: 'dshwd-dot dshwd-developing' }), isZh ? 'Agent 运行中' : 'Running'),
        h('span', { className: 'dshwd-topo-leg' }, h('span', { className: 'dshwd-dot dshwd-review' }), t.review),
        h('span', { className: 'dshwd-topo-leg' }, h('span', { className: 'dshwd-dot dshwd-merged' }), t.merged),
        h('span', { className: 'dshwd-topo-leg' }, h('span', { className: 'dshwd-dot dshwd-broken' }), t.broken),
      ),
    ),

    repos.map((view) => {
      const list = view.tasks as TaskView[]
      return h(
        'section',
        { key: view.project.id, className: 'dshwd-topo-repo' },
        h(
          'header',
          { className: 'dshwd-topo-repo-head' },
          h(
            'div',
            { className: 'dshwd-topo-repo-id' },
            h(
              'button',
              {
                type: 'button',
                className: 'dshwd-topo-repo-btn',
                title: t.boardOpenProject,
                onClick: () => props.onSelectProject(view.project.id),
              },
              view.project.name,
            ),
            h('span', { className: 'dshwd-topo-trunk dshwd-mono' }, t.boardBaseline),
            h('span', { className: 'dshwd-mono' }, view.project.baseBranch || 'main'),
            h('span', { className: 'dshwd-mono dshwd-text-muted', style: { fontSize: '11px' } }, view.project.repoPath),
          ),
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
            h('span', { className: 'dshwd-mono dshwd-text-muted', style: { fontSize: '11px' } }, fill(t.boardWorktrees, { n: list.length })),
            h(
              'button',
              {
                type: 'button',
                className: 'dshwd-btn dshwd-btn-mini dshwd-btn-outline',
                onClick: () => props.onPublish(view.project.id),
              },
              t.publish,
            ),
          ),
        ),
        h(
          'div',
          { className: 'dshwd-topo-canvas' },
          list.length
            ? list.map((tv, idx) => {
                const task = tv.task
                const running = props.runningOf(task)
                const st = boardStatus(tv.snapshot.status, running)
                const pendingKind = props.pendingOf(task)
                const isLast = idx === list.length - 1
                const ahead = Number(tv.snapshot.worktree?.ahead) || 0
                const dirty = Number(tv.snapshot.worktree?.dirtyCount) || 0
                const stroke =
                  st.key === 'broken'
                    ? 'var(--err)'
                    : running
                      ? 'var(--accent)'
                      : st.key === 'merged' || st.key === 'cleaned'
                        ? 'var(--ok)'
                        : st.key === 'review' || pendingKind
                          ? 'var(--warn)'
                          : 'var(--text-3)'
                const cardMod =
                  st.key === 'broken'
                    ? ' dshwd-topo-card--err'
                    : running
                      ? ' dshwd-topo-card--run'
                      : st.key === 'merged' || st.key === 'cleaned'
                        ? ' dshwd-topo-card--merged'
                        : st.key === 'review' || pendingKind
                          ? ' dshwd-topo-card--review'
                          : ''
                const cItems = criteria(task, tv.snapshot.status)
                const cProg = criteriaProgress(cItems)
                const estimate = parseEstimate(task.estimate)
                const due = dueStateOf(task.dueAt)
                const beadCount = Math.min(ahead, 4)

                return h(
                  'div',
                  { key: task.id, className: 'dshwd-topo-row' },
                  h(
                    'div',
                    { className: 'dshwd-topo-svg', 'aria-hidden': 'true' },
                    h(
                      'svg',
                      { viewBox: '0 0 140 72', preserveAspectRatio: 'none' },
                      h('title', null, `${boardBranch(task.branch)} · ${String(pendingLabel(t, pendingKind) || boardStatusLabel(t, st))} · +${ahead} · ${dirty > 0 ? fill(t.boardDirtyCount, { n: dirty }) : t.boardClean}`),
                      h('line', {
                        x1: 24,
                        y1: 0,
                        x2: 24,
                        y2: isLast ? 36 : 72,
                        stroke: 'var(--line-strong)',
                        strokeWidth: 2,
                      }),
                      h('path', {
                        d: 'M 24 16 C 24 38, 62 36, 136 36',
                        fill: 'none',
                        stroke,
                        strokeWidth: 2,
                        strokeDasharray: st.key === 'merged' || st.key === 'cleaned' ? '4 3' : undefined,
                      }),
                      h('circle', { cx: 24, cy: 16, r: 3.5, fill: 'var(--bg-card)', stroke: 'var(--line-strong)', strokeWidth: 2 }),
                      h('circle', { cx: 134, cy: 36, r: running ? 5 : 4, fill: stroke }),
                      running
                        ? h('circle', { cx: 134, cy: 36, r: 9.5, fill: 'none', stroke, strokeOpacity: 0.4, strokeWidth: 1.5 })
                        : null,
                      Array.from({ length: beadCount }).map((_, bi) =>
                        h('circle', {
                          key: bi,
                          cx: 62 + bi * 16,
                          cy: 36,
                          r: 2.5,
                          fill: 'var(--bg-card)',
                          stroke,
                          strokeWidth: 1.5,
                        }),
                      ),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'dshwd-topo-card-wrap' + cardMod },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshwd-topo-card',
                        title: `${boardBranch(task.branch)} · ${String(pendingLabel(t, pendingKind) || boardStatusLabel(t, st))} · +${ahead} · ${dirty > 0 ? fill(t.boardDirtyCount, { n: dirty }) : t.boardClean}`,
                        onClick: () => props.onSelectTask(task.id, view.project.id),
                      },
                    h(
                      'div',
                      { style: { minWidth: 0 } },
                      h(
                        'div',
                        { className: 'dshwd-topo-card-title' },
                        task.pinnedAt ? h('span', { style: { color: 'var(--accent)', display: 'inline-flex' } }, iconSvg('star', 14)) : null,
                        h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, task.title),
                      ),
                      h(
                        'div',
                        { className: 'dshwd-topo-card-sub dshwd-mono' },
                        h('span', null, boardBranch(task.branch)),
                        h('span', null, `+${ahead}`),
                        dirty > 0
                          ? h('span', { className: 'dshwd-text-warn' }, fill(t.boardDirtyCount, { n: dirty }))
                          : h('span', { className: 'dshwd-text-ok' }, t.boardClean),
                        cItems.length ? h('span', null, `${cProg.checked}/${cProg.total}`) : null,
                      ),
                    ),
                    h(
                      'div',
                      { style: { display: 'flex', gap: '5px', flexWrap: 'wrap' } },
                      h(
                        'span',
                        { className: 'dshwd-chip' + (pendingKind ? ' dshwd-warn' : st.chip ? ' dshwd-' + st.chip : '') },
                        pendingKind ? pendingLabel(t, pendingKind) : boardStatusLabel(t, st),
                      ),
                      estimate.ok && estimate.value != null
                        ? h('span', { className: 'dshwd-chip dshwd-mono' }, fill(t.taskEstimatePoints, { n: estimate.value }))
                        : null,
                      due && due.kind !== 'later'
                        ? h(
                            'span',
                            { className: 'dshwd-chip' + (due.kind === 'overdue' ? ' dshwd-err' : ' dshwd-warn') },
                            due.kind === 'overdue'
                              ? String(t.taskDueOverdue).replace('{n}', String(due.days))
                              : due.kind === 'today'
                                ? t.taskDueToday
                                : String(t.taskDueSoon).replace('{n}', String(due.days)),
                          )
                        : null,
                      isWorkTiming(task) ? h('span', { className: 'dshwd-chip dshwd-accent' }, t.taskWorkTiming) : null,
                    ),
                    h(
                      'span',
                      { className: 'dshwd-mono dshwd-text-muted', style: { fontSize: '11px', textAlign: 'right' } },
                      workTotalText(t, task),
                    ),
                    h(
                      'span',
                      { className: 'dshwd-btn dshwd-btn-mini dshwd-btn-outline' },
                      t.boardOpenCockpit,
                    ),
                    ),
                    pendingKind || st.key === 'review'
                      ? h(
                          'button',
                          {
                            type: 'button',
                            className: 'dshwd-btn dshwd-btn-mini dshwd-btn-outline',
                            title: String(t.boardAcceptanceView),
                            onClick: () => props.onAcceptance?.(task.id, view.project.id),
                          },
                          t.boardAcceptanceView,
                        )
                      : null,
                  ),
                )
              })
            : h('div', { className: 'dshwd-hint', style: { padding: '8px 4px' } }, t.noTasks),
        ),
      )
    }),
  )
}
