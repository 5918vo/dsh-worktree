import { h } from '../ui'
import { Icon } from '../primitives'
import { relTime, taskStamp } from '../format'
import type { ProjectView, TaskView } from '../../models'
import { boardBranch, boardStat, boardStatus, boardStatusLabel } from '../model'
import { dueStateOf, parseEstimate } from '../../task-meta'
import { isWorkTiming } from '../../task-timer'
import { pendingLabel } from '../status'
import { quickActionKey, type QuickAction, type TaskAttention } from '../task-attention'
import { fill } from '../markdown'

export interface KanbanBoardProps {
  t: any
  views: ProjectView[]
  selectedProjectId: string
  runningOf: (task: any) => boolean
  pendingOf: (task: any) => string
  attentionOf: (view: TaskView) => TaskAttention
  onSelectTask: (taskId: string, projectId: string) => void
  onSelectProject: (projectId: string) => void
  onQuick: (action: QuickAction, view: TaskView, projectId: string) => void
  onPinTask: (taskId: string, pinned: boolean) => void
  onPublish: (projectId?: string) => void
}

type ColumnKey = 'ready' | 'active' | 'review' | 'done'

interface KanbanEntry {
  tv: TaskView
  projectId: string
  projectName: string
  column: ColumnKey
}

function classifyColumn(tv: TaskView, running: boolean): ColumnKey {
  const st = boardStatus(tv.snapshot.status, running).key
  if (st === 'merged' || st === 'cleaned') return 'done'
  if (st === 'review') return 'review'
  if (st === 'developing' || st === 'reviewing' || st === 'broken') return 'active'
  return 'ready'
}

/**
 * Full-width 4-column Kanban Mission Board: Ready / Active / Review / Merged.
 * Clicking any card opens it in the focused Split Workbench.
 */
export function KanbanBoard(props: KanbanBoardProps) {
  const { t } = props
  const isZh = String(t.publish || '').includes('发布')

  const scopedViews = props.selectedProjectId
    ? props.views.filter((v) => v.project.id === props.selectedProjectId)
    : props.views

  const entries: KanbanEntry[] = []
  for (const view of scopedViews) {
    for (const tv of view.tasks) {
      entries.push({
        tv,
        projectId: view.project.id,
        projectName: view.project.name,
        column: classifyColumn(tv, props.runningOf(tv.task)),
      })
    }
  }

  const columns: Array<{ key: ColumnKey; title: string; tone: string }> = [
    { key: 'ready', title: isZh ? '待开始' : 'Ready', tone: 'ready' },
    { key: 'active', title: isZh ? '开发中 / 验收中' : 'In Progress', tone: 'developing' },
    { key: 'review', title: isZh ? '待验收合并' : 'Ready for Review', tone: 'review' },
    { key: 'done', title: isZh ? '已合并 / 已清理' : 'Merged', tone: 'merged' },
  ]

  return h(
    'main',
    { className: 'dshwd-kanban-wrap', 'aria-label': isZh ? '任务看板' : 'Kanban Board' },
    h(
      'div',
      { className: 'dshwd-kanban-grid' },
      columns.map((col) => {
        const list = entries.filter((item) => item.column === col.key)
        return h(
          'section',
          { key: col.key, className: 'dshwd-kanban-col' },
          h(
            'header',
            { className: 'dshwd-kanban-col-head' },
            h(
              'div',
              { className: 'dshwd-kanban-col-title' },
              h('span', { className: 'dshwd-dot dshwd-' + col.tone, 'aria-hidden': 'true' }),
              h('span', null, col.title),
              h('span', { className: 'dshwd-kanban-count dshwd-mono' }, String(list.length)),
            ),
            col.key === 'ready'
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
                    title: t.publish,
                    onClick: () => props.onPublish(props.selectedProjectId || undefined),
                  },
                  '+',
                )
              : null,
          ),
          h(
            'div',
            { className: 'dshwd-kanban-cards' },
            list.length
              ? list.map(({ tv, projectId, projectName }) => {
                  const task = tv.task
                  const running = props.runningOf(task)
                  const st = boardStatus(tv.snapshot.status, running)
                  const pendingKind = props.pendingOf(task)
                  const attention = props.attentionOf(tv)
                  const due = dueStateOf(task.dueAt)
                  const estimate = parseEstimate(task.estimate)
                  const tags = Array.isArray(task.tags) ? task.tags : []
                  const quick = attention.quickAction

                  return h(
                    'article',
                    {
                      key: task.id,
                      className: 'dshwd-kcard' + (st.key === 'broken' ? ' dshwd-kcard--err' : pendingKind ? ' dshwd-kcard--warn' : ''),
                    },
                    h(
                      'div',
                      { className: 'dshwd-kcard-top' },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'dshwd-kcard-proj',
                          onClick: () => props.onSelectProject(projectId),
                        },
                        projectName,
                      ),
                      h(
                        'div',
                        { className: 'dshwd-kcard-tools' },
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'dshwd-item-action' + (task.pinnedAt ? ' dshwd-item-action-on' : ''),
                            title: task.pinnedAt ? t.unpinTask : t.pinTask,
                            onClick: () => props.onPinTask(task.id, !task.pinnedAt),
                          },
                          h(Icon, { name: 'pin' }),
                        ),
                      ),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshwd-kcard-body',
                        onClick: () => props.onSelectTask(task.id, projectId),
                      },
                      h('div', { className: 'dshwd-kcard-title' }, task.title),
                      task.description ? h('div', { className: 'dshwd-kcard-desc' }, task.description) : null,
                      h(
                        'div',
                        { className: 'dshwd-kcard-chips' },
                        h(
                          'span',
                          { className: 'dshwd-chip dshwd-chip-sm' + (pendingKind ? ' dshwd-warn' : st.chip ? ' dshwd-' + st.chip : '') },
                          pendingKind ? pendingLabel(t, pendingKind) : boardStatusLabel(t, st),
                        ),
                        task.priority === 'high' ? h('span', { className: 'dshwd-chip dshwd-chip-sm dshwd-warn' }, t.priorityHigh) : null,
                        estimate.ok && estimate.value != null
                          ? h('span', { className: 'dshwd-chip dshwd-chip-sm' }, fill(t.taskEstimatePoints, { n: estimate.value }))
                          : null,
                        due && due.kind !== 'later'
                          ? h(
                              'span',
                              { className: 'dshwd-chip dshwd-chip-sm' + (due.kind === 'overdue' ? ' dshwd-err' : ' dshwd-warn') },
                              due.kind === 'overdue'
                                ? String(t.taskDueOverdue).replace('{n}', String(due.days))
                                : due.kind === 'today'
                                  ? t.taskDueToday
                                  : String(t.taskDueSoon).replace('{n}', String(due.days)),
                            )
                          : null,
                        isWorkTiming(task) ? h('span', { className: 'dshwd-chip dshwd-chip-sm dshwd-accent' }, t.taskWorkTiming) : null,
                        tags.slice(0, 2).map((tag) => h('span', { key: tag, className: 'dshwd-chip dshwd-chip-sm dshwd-tag' }, '#' + tag)),
                      ),
                    ),
                    h(
                      'div',
                      { className: 'dshwd-kcard-foot' },
                      h('span', { className: 'dshwd-kcard-branch dshwd-mono' }, boardBranch(task.branch)),
                      h('span', { className: 'dshwd-kcard-meta dshwd-mono' }, boardStat(tv.snapshot) + ' · ' + relTime(taskStamp(task, tv.snapshot), t)),
                      quick
                        ? h(
                            'button',
                            {
                              type: 'button',
                              className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
                              onClick: () => props.onQuick(quick, tv, projectId),
                            },
                            t[quickActionKey(quick)],
                          )
                        : null,
                    ),
                  )
                })
              : h('div', { className: 'dshwd-kanban-empty' }, isZh ? '暂无任务' : 'No tasks'),
          ),
        )
      }),
    ),
  )
}
