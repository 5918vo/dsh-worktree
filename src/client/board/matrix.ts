import { React, h } from '../ui'
import { iconSvg } from '../icons'
import type { ProjectView, TaskView } from '../../models'
import { boardBranch, boardStatus, boardStatusLabel, criteria, criteriaProgress } from '../model'
import { parseEstimate } from '../../task-meta'
import { hasWorkRecord, isWorkTiming } from '../../task-timer'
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
  selectedIds: Set<string>
  onToggleSelect: (taskId: string) => void
  onSelectAll: (taskIds: string[], selected: boolean) => void
  onBulkArchive: (archived: boolean) => void
  onBulkCleanup: () => void
}

type SortKey = 'updated' | 'status' | 'ahead'
type Row = { tv: TaskView; projectId: string; projectName: string }

/**
 * High-speed keyboard-first Operations Matrix (j/k navigate, Enter opens in Focus, p pins).
 */
export function MatrixView(props: MatrixViewProps) {
  const { t } = props
  const isZh = String(t.publish || '').includes('发布')
  const [cursor, setCursor] = React.useState(0)
  const [sort, setSort] = React.useState({ key: 'updated' as SortKey, dir: 'desc' as 'asc' | 'desc' })

  const rows: Row[] = React.useMemo(() => {
    const scoped = props.selectedProjectId
      ? props.views.filter((v) => v.project.id === props.selectedProjectId)
      : props.views
    const out: Row[] = []
    for (const view of scoped) {
      for (const tv of view.tasks as TaskView[]) {
        out.push({ tv, projectId: view.project.id, projectName: view.project.name })
      }
    }
    return out
  }, [props.views, props.selectedProjectId])

  const sortedRows = React.useMemo(() => {
    const arr = rows.slice()
    const dir = sort.dir === 'asc' ? 1 : -1
    arr.sort((a, b) => {
      let cmp = 0
      if (sort.key === 'status') {
        const av = boardStatus(a.tv.snapshot.status, props.runningOf(a.tv.task)).key
        const bv = boardStatus(b.tv.snapshot.status, props.runningOf(b.tv.task)).key
        cmp = av.localeCompare(bv)
      } else if (sort.key === 'ahead') {
        cmp = (Number(a.tv.snapshot.worktree?.ahead) || 0) - (Number(b.tv.snapshot.worktree?.ahead) || 0)
      } else {
        const at = Number(a.tv.task.updatedAt) || Number(a.tv.snapshot.worktree?.lastCommitAt) || 0
        const bt = Number(b.tv.task.updatedAt) || Number(b.tv.snapshot.worktree?.lastCommitAt) || 0
        cmp = at - bt
      }
      return cmp * dir
    })
    return arr
  }, [rows, sort, props.runningOf])

  const showProject = !props.selectedProjectId
  const showWork = rows.some(({ tv }) => {
    const est = parseEstimate(tv.task.estimate)
    return hasWorkRecord(tv.task) || (est.ok && est.value != null)
  })
  const allSelected = sortedRows.length > 0 && sortedRows.every((r: Row) => props.selectedIds.has(r.tv.task.id))
  const clamped = sortedRows.length ? Math.min(cursor, sortedRows.length - 1) : 0

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (document.querySelector('[role="dialog"]')) return
      const active = document.activeElement as HTMLElement | null
      if (active && (/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) || active.isContentEditable)) return
      if (!sortedRows.length) return
      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault()
        setCursor((c: number) => Math.min(sortedRows.length - 1, c + 1))
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault()
        setCursor((c: number) => Math.max(0, c - 1))
      } else if (e.key === 'Enter' && sortedRows[clamped]) {
        e.preventDefault()
        props.onSelectTask(sortedRows[clamped].tv.task.id, sortedRows[clamped].projectId)
      } else if (e.key.toLowerCase() === 'p' && sortedRows[clamped]) {
        e.preventDefault()
        const task = sortedRows[clamped].tv.task
        props.onPinTask(task.id, !task.pinnedAt)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [sortedRows, clamped, props.onSelectTask, props.onPinTask])

  const sortHeader = (key: SortKey, label: any) =>
    h(
      'button',
      {
        type: 'button',
        className: 'dshwd-matrix-sort' + (sort.key === key ? ' dshwd-on' : ''),
        title: key === 'updated' ? String(t.boardMatrixUpdated) : String(t.boardMatrixSort),
        onClick: () => setSort((s: { key: SortKey; dir: 'asc' | 'desc' }) => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' })),
      },
      label,
      sort.key === key ? (sort.dir === 'desc' ? ' ↓' : ' ↑') : null,
    )

  return h(
    'main',
    { className: 'dshwd-matrix-wrap', 'aria-label': isZh ? '任务分诊矩阵' : 'Operations Matrix' },
    h(
      'div',
      { className: 'dshwd-topo-head' },
      h(
        'div',
        null,
        h('h1', { className: 'dshwd-topo-title' }, isZh ? '高速任务分诊矩阵' : 'High-Speed Operations Matrix'),
      ),
      h('span', { className: 'dshwd-mono dshwd-text-muted', style: { fontSize: '11px' } }, `${rows.length} ${t.taskUnit}`),
    ),
    props.selectedIds.size > 0
      ? h(
          'div',
          { className: 'dshwd-matrix-bulk' },
          h('strong', null, fill(t.boardMatrixSelected, { n: props.selectedIds.size })),
          h(
            'button',
            {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-mini',
              onClick: () => props.onBulkArchive(true),
            },
            t.boardMatrixArchive,
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-mini',
              onClick: () => props.onBulkArchive(false),
            },
            t.boardMatrixUnarchive,
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-mini',
              onClick: () => props.onBulkCleanup(),
            },
            t.boardMatrixCleanup,
          ),
          h('span', { className: 'dshwd-spacer' }),
          h(
            'button',
            {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
              onClick: () => props.onSelectAll(sortedRows.map((r: Row) => r.tv.task.id), false),
            },
            t.boardMatrixClearSelection,
          ),
        )
      : null,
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
              h(
                'th',
                { className: 'dshwd-matrix-check' },
                h('input', {
                  type: 'checkbox',
                  checked: allSelected,
                  title: String(t.boardMatrixSelectAll),
                  'aria-label': String(t.boardMatrixSelectAll),
                  onChange: () => props.onSelectAll(sortedRows.map((r: Row) => r.tv.task.id), !allSelected),
                }),
              ),
              h('th', null, sortHeader('updated', isZh ? '任务' : 'Task')),
              showProject ? h('th', null, isZh ? '项目' : 'Project') : null,
              h('th', null, sortHeader('status', t.status)),
              h('th', null, sortHeader('ahead', isZh ? '领先提交' : 'Ahead')),
              h('th', null, t.acceptanceCriteria),
              showWork ? h('th', null, isZh ? '估算 / 工时' : 'Size / Work') : null,
              h('th', { style: { textAlign: 'right' } }, t.operations),
            ),
          ),
          h(
            'tbody',
            null,
            sortedRows.map((row: Row, idx: number) => {
              const { tv, projectId, projectName } = row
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
              const selected = props.selectedIds.has(task.id)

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
                  { className: 'dshwd-matrix-check' },
                  h('input', {
                    type: 'checkbox',
                    checked: selected,
                    title: task.title,
                    'aria-label': task.title,
                    onClick: (e: any) => e.stopPropagation(),
                    onChange: () => props.onToggleSelect(task.id),
                  }),
                ),
                h(
                  'td',
                  null,
                  h(
                    'div',
                    { style: { display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 } },
                    h('span', { className: 'dshwd-dot dshwd-' + st.dot }),
                    task.pinnedAt ? h('span', { style: { color: 'var(--accent)', display: 'inline-flex' } }, iconSvg('star', 14)) : null,
                    h('span', null, task.title),
                  ),
                  h(
                    'div',
                    { className: 'dshwd-mono dshwd-text-muted', style: { fontSize: '11px', paddingLeft: '15px' } },
                    boardBranch(task.branch),
                  ),
                ),
                showProject
                  ? h('td', { className: 'dshwd-mono', style: { color: 'var(--text-2)', fontSize: '11.5px' } }, projectName)
                  : null,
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
                  h(
                    'span',
                    { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' } },
                    h('span', null, `+${ahead}`),
                    dirty > 0
                      ? h('span', { className: 'dshwd-text-warn' }, fill(t.boardDirtyCount, { n: dirty }))
                      : h('span', { className: 'dshwd-text-ok' }, t.boardClean),
                  ),
                ),
                h(
                  'td',
                  { className: 'dshwd-mono', style: { fontSize: '11.5px' } },
                  cItems.length ? `${cProg.checked}/${cProg.total}` : '—',
                ),
                showWork
                  ? h(
                      'td',
                      { className: 'dshwd-mono', style: { fontSize: '11.5px' } },
                      h(
                        'span',
                        { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' } },
                        estimate.ok && estimate.value != null
                          ? h('span', null, fill(t.taskEstimatePoints, { n: estimate.value }))
                          : null,
                        h('span', null, workTotalText(t, task)),
                        isWorkTiming(task)
                          ? h('span', { className: 'dshwd-chip dshwd-accent dshwd-chip-sm' }, t.taskWorkTiming)
                          : null,
                      ),
                    )
                  : null,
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
                        className: 'dshwd-btn dshwd-btn-mini dshwd-btn-outline',
                        onClick: (e: any) => {
                          e.stopPropagation()
                          props.onSelectTask(task.id, projectId)
                        },
                      },
                      t.boardOpen,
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
