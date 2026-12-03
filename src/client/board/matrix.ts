import { React, h } from '../ui'
import type { ProjectView, TaskView } from '../../models'
import { boardBranch, boardStatus, boardStatusLabel, criteria, criteriaProgress } from '../model'
import { parseEstimate } from '../../task-meta'
import { isWorkTiming } from '../../task-timer'
import { workTotalText } from '../work-format'
import { pendingLabel } from '../status'
import { fill } from '../markdown'
import { quickActionKey, type QuickAction, type TaskAttention } from '../task-attention'

export interface MatrixViewProps {
  t: any
  views: ProjectView[]
  selectedProjectId: string
  runningOf: (task: any) => boolean
  pendingOf: (task: any) => string
  attentionOf: (view: TaskView) => TaskAttention
  onSelectTask: (taskId: string, projectId: string) => void
  onQuick: (action: QuickAction, view: TaskView, projectId: string) => void
  onPinTask: (taskId: string, pinned: boolean) => void
}

/**
 * High-speed keyboard-first Operations Matrix (j/k navigate, Enter opens in Focus, p pins).
 */
export function MatrixView(props: MatrixViewProps) {
  const { t } = props
  const isZh = String(t.publish || '').includes('发布')
  const [cursor, setCursor] = React.useState(0)

  const rows: Array<{ tv: TaskView; projectId: string; projectName: string }> = React.useMemo(() => {
    const scoped = props.selectedProjectId
      ? props.views.filter((v) => v.project.id === props.selectedProjectId)
      : props.views
    const out: Array<{ tv: TaskView; projectId: string; projectName: string }> = []
    for (const view of scoped) {
      for (const tv of view.tasks as TaskView[]) {
        out.push({ tv, projectId: view.project.id, projectName: view.project.name })
      }
    }
    return out
  }, [props.views, props.selectedProjectId])

  const clamped = rows.length ? Math.min(cursor, rows.length - 1) : 0

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (document.querySelector('[role="dialog"]')) return
      const active = document.activeElement as HTMLElement | null
      if (active && (/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) || active.isContentEditable)) return
      if (!rows.length) return
      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault()
        setCursor((c: number) => Math.min(rows.length - 1, c + 1))
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault()
        setCursor((c: number) => Math.max(0, c - 1))
      } else if (e.key === 'Enter' && rows[clamped]) {
        e.preventDefault()
        props.onSelectTask(rows[clamped].tv.task.id, rows[clamped].projectId)
      } else if (e.key.toLowerCase() === 'p' && rows[clamped]) {
        e.preventDefault()
        const task = rows[clamped].tv.task
        props.onPinTask(task.id, !task.pinnedAt)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [rows, clamped])

  return h(
    'main',
    { className: 'dshwd-matrix-wrap', 'aria-label': isZh ? '任务分诊矩阵' : 'Operations Matrix' },
    h(
      'div',
      { className: 'dshwd-topo-head' },
      h(
        'div',
        null,
        h('div', { className: 'dshwd-topo-eyebrow dshwd-mono' }, 'OPERATIONS MATRIX · J / K / ENTER / P'),
        h('h1', { className: 'dshwd-topo-title' }, isZh ? '高速任务分诊矩阵' : 'High-Speed Operations Matrix'),
      ),
      h('span', { className: 'dshwd-mono dshwd-text-muted', style: { fontSize: '11px' } }, `${rows.length} ${t.taskUnit}`),
    ),
    rows.length
      ? h(
          'table',
          { className: 'dshwd-matrix-table' },
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              h('th', null, isZh ? '任务 / 分支' : 'Task / Branch'),
              h('th', null, isZh ? '项目' : 'Project'),
              h('th', null, t.status),
              h('th', null, 'Git (+ / dirty)'),
              h('th', null, t.acceptanceCriteria),
              h('th', null, isZh ? '估算 / 工时' : 'Size / Work'),
              h('th', { style: { textAlign: 'right' } }, t.operations),
            ),
          ),
          h(
            'tbody',
            null,
            rows.map(({ tv, projectId, projectName }, idx) => {
              const task = tv.task
              const running = props.runningOf(task)
              const st = boardStatus(tv.snapshot.status, running)
              const pendingKind = props.pendingOf(task)
              const attention = props.attentionOf(tv)
              const quick = attention.quickAction
              const ahead = Number(tv.snapshot.worktree?.ahead) || 0
              const dirty = Number(tv.snapshot.worktree?.dirtyCount) || 0
              const cItems = criteria(task, tv.snapshot.status)
              const cProg = criteriaProgress(cItems)
              const estimate = parseEstimate(task.estimate)

              return h(
                'tr',
                {
                  key: task.id,
                  className: 'dshwd-matrix-row' + (idx === clamped ? ' dshwd-sel' : ''),
                  onMouseEnter: () => setCursor(idx),
                  onClick: () => props.onSelectTask(task.id, projectId),
                },
                h(
                  'td',
                  null,
                  h(
                    'div',
                    { style: { display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 } },
                    h('span', { className: 'dshwd-dot dshwd-' + st.dot }),
                    task.pinnedAt ? h('span', { style: { color: 'var(--accent)' } }, '★') : null,
                    h('span', null, task.title),
                  ),
                  h(
                    'div',
                    { className: 'dshwd-mono dshwd-text-muted', style: { fontSize: '10.5px', paddingLeft: '15px' } },
                    boardBranch(task.branch),
                  ),
                ),
                h('td', { className: 'dshwd-mono', style: { color: 'var(--text-2)', fontSize: '11.5px' } }, projectName),
                h(
                  'td',
                  null,
                  h(
                    'span',
                    { className: 'dshwd-chip' + (pendingKind ? ' dshwd-warn' : st.chip ? ' dshwd-' + st.chip : '') },
                    pendingKind ? pendingLabel(t, pendingKind) : boardStatusLabel(t, st),
                  ),
                ),
                h(
                  'td',
                  { className: 'dshwd-mono', style: { fontSize: '11.5px' } },
                  `+${ahead} · `,
                  dirty > 0 ? h('span', { className: 'dshwd-text-warn' }, `${dirty} dirty`) : h('span', { className: 'dshwd-text-ok' }, 'clean'),
                ),
                h(
                  'td',
                  { className: 'dshwd-mono', style: { fontSize: '11.5px' } },
                  cItems.length ? `${cProg.checked}/${cProg.total}` : '—',
                ),
                h(
                  'td',
                  { className: 'dshwd-mono', style: { fontSize: '11.5px' } },
                  estimate.ok && estimate.value != null ? fill(t.taskEstimatePoints, { n: estimate.value }) + ' · ' : '',
                  workTotalText(t, task),
                  isWorkTiming(task) ? h('span', { className: 'dshwd-chip dshwd-accent dshwd-chip-sm', style: { marginLeft: '6px' } }, t.taskWorkTiming) : null,
                ),
                h(
                  'td',
                  { style: { textAlign: 'right' } },
                  h(
                    'div',
                    { style: { display: 'inline-flex', gap: '5px' } },
                    quick
                      ? h(
                          'button',
                          {
                            type: 'button',
                            className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
                            onClick: (e: any) => {
                              e.stopPropagation()
                              props.onQuick(quick, tv, projectId)
                            },
                          },
                          t[quickActionKey(quick)],
                        )
                      : null,
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshwd-btn dshwd-btn-mini',
                        onClick: (e: any) => {
                          e.stopPropagation()
                          props.onSelectTask(task.id, projectId)
                        },
                      },
                      isZh ? '进入 →' : 'Open →',
                    ),
                  ),
                ),
              )
            }),
          ),
        )
      : h('div', { className: 'dshwd-empty' }, h('div', { className: 'dshwd-empty-title' }, t.noTasks)),
  )
}
