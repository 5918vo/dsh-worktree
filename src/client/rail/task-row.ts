import { h } from '../ui'
import { Icon } from '../primitives'
import { pad2, relTime, taskStamp } from '../format'
import type { ProjectView, TaskView } from '../../models'
import { boardBranch, boardStat, boardStatTitle, boardStatus, boardStatusLabel, criteria, criteriaProgress } from '../model'
import { dueStateOf, parseEstimate } from '../../task-meta'
import { isWorkTiming } from '../../task-timer'
import { quickActionKey, type QuickAction } from '../task-attention'
import { railRowSignals, signalIcon, type RailSignal } from '../rail-summary'
import type { RailProps } from './types'

const QUICK_ICON: Record<QuickAction, string> = {
  recover: 'refresh',
  handle: 'message',
  review: 'checkCircle',
  'open-session': 'terminal',
}

export function renderTaskRow(
  t: any,
  tv: TaskView,
  view: ProjectView,
  props: RailProps,
  moreOpen: string,
  setMoreOpen: (id: string) => void,
  moreBtnRef: any,
) {
  const task = tv.task
  const running = props.runningOf(task)
  const status = boardStatus(tv.snapshot.status, running)
  const pendingKind = props.pendingOf(task)
  const health = props.healthOf(task)
  const attention = props.attentionOf(tv)
  const active = props.selectedTaskId === task.id
  const open = moreOpen === task.id
  const quick = attention.quickAction
  const estimate = parseEstimate(task.estimate)
  const deps = props.depsOf ? props.depsOf(task) : null
  const due = dueStateOf(task.dueAt)
  const startedAt = isWorkTiming(task) ? new Date(Number(task.workStartedAt)) : null

  const signals = railRowSignals({
    t,
    statusLabel: boardStatusLabel(t, status),
    statusTone: (status.chip || '') as any,
    pendingKind,
    taskStatus: tv.snapshot.status,
    health,
    running,
    attention,
    deps,
    due,
    criteria: criteriaProgress(criteria(task, tv.snapshot.status)),
    estimate: estimate.ok && estimate.value != null ? estimate.value : null,
    timerClock: startedAt ? pad2(startedAt.getHours()) + ':' + pad2(startedAt.getMinutes()) : '',
    postMergeAhead: Number((tv.snapshot && tv.snapshot.postMergeAhead) || 0),
    tags: task.tags,
    priority: task.priority,
  })
  const chips = signals.lead ? [signals.status, signals.lead] : [signals.status]
  const moreCount = signals.more.length

  return h(
    'div',
    {
      key: task.id,
      className: 'dshwd-item' + (active ? ' dshwd-active' : '') + (open ? ' dshwd-item-more-open' : ''),
    },
    h(
      'button',
      {
        type: 'button',
        className: 'dshwd-item-main',
        'aria-current': active ? 'true' : 'false',
        onClick: () => props.onSelectTask(task.id, view.project.id),
      },
      h(
        'div',
        { className: 'dshwd-item-row1' },
        h('span', { className: 'dshwd-dot dshwd-' + status.dot, 'aria-hidden': 'true' }),
        task.pinnedAt ? h('span', { className: 'dshwd-pin-mark', 'aria-hidden': 'true' }, h(Icon, { name: 'pin' })) : null,
        h('span', { className: 'dshwd-item-title' }, task.title),
        h('span', { className: 'dshwd-item-stat dshwd-mono', title: boardStatTitle(t, tv.snapshot) }, boardStat(tv.snapshot)),
      ),
      h(
        'div',
        { className: 'dshwd-item-row2' },
        h('span', { className: 'dshwd-mono' }, boardBranch(task.branch)),
        h('span', null, task.archivedAt ? t.archived : relTime(taskStamp(task, tv.snapshot), t)),
      ),
      h(
        'div',
        { className: 'dshwd-item-chips' },
        chips.map((signal: RailSignal) =>
          h(
            'span',
            {
              key: signal.kind,
              className: 'dshwd-chip dshwd-chip-sm' + (signal.tone ? ' dshwd-' + signal.tone : ''),
              title: signal.title || signal.label,
            },
            signal.label,
          ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'dshwd-item-actions' },
      h(
        'button',
        {
          type: 'button',
          className: 'dshwd-item-action dshwd-pin' + (task.pinnedAt ? ' dshwd-item-action-on' : ''),
          title: task.pinnedAt ? t.unpinTask : t.pinTask,
          'aria-label': (task.pinnedAt ? t.unpinTask : t.pinTask) + (active ? ' · ' + task.title : ''),
          'aria-pressed': task.pinnedAt ? 'true' : 'false',
          onClick: () => props.onPinTask(task.id, !task.pinnedAt),
        },
        h(Icon, { name: 'pin' }),
      ),
      moreCount
        ? h(
            'button',
            {
              ref: open ? moreBtnRef : undefined,
              type: 'button',
              className: 'dshwd-item-action' + (open ? ' dshwd-item-action-on' : ''),
              title: t.moreStates,
              'aria-label': t.moreStates + ' · ' + String(moreCount) + (active ? ' · ' + task.title : ''),
              'aria-expanded': open ? 'true' : 'false',
              onClick: () => setMoreOpen(open ? '' : task.id),
              onKeyDown: (e: any) => {
                if (e.key === 'Escape' && open) {
                  e.preventDefault()
                  e.stopPropagation()
                  setMoreOpen('')
                  if (moreBtnRef.current) moreBtnRef.current.focus()
                }
              },
            },
            h(Icon, { name: 'more' }),
          )
        : null,
      quick
        ? h(
            'button',
            {
              type: 'button',
              className: 'dshwd-item-action' + (quick === 'handle' ? ' dshwd-item-action-cta' : ''),
              title: t[quickActionKey(quick)],
              'aria-label': t[quickActionKey(quick)] + ' · ' + task.title,
              onClick: () => props.onQuick(quick, tv, view.project.id),
            },
            h(Icon, { name: QUICK_ICON[quick] }),
          )
        : null,
    ),
    open
      ? h(
          'div',
          { className: 'dshwd-more', role: 'group', 'aria-label': t.moreStates },
          h('div', { className: 'dshwd-more-head' }, t.moreStates),
          signals.more.map((signal: RailSignal) =>
            h(
              'div',
              { key: signal.kind, className: 'dshwd-more-item' + (signal.tone === 'err' ? ' dshwd-more-item-err' : '') },
              h(Icon, { name: signalIcon(signal.kind) }),
              h('span', { title: signal.title }, signal.label),
            ),
          ),
        )
      : null,
  )
}
