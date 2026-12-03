import { h } from '../ui'
import { Icon } from '../primitives'
import { pad2, relTime, taskStamp } from '../format'
import type { ProjectView, TaskView } from '../../models'
import { boardBranch, boardStat, boardStatTitle, boardStatus, boardStatusLabel } from '../model'
import { dueStateOf, parseEstimate } from '../../task-meta'
import { isWorkTiming } from '../../task-timer'
import { pendingLabel, postMergeLabel } from '../status'
import { quickActionKey, type QuickAction, type SessionHealth } from '../task-attention'
import { fill } from '../markdown'
import type { RailProps } from './types'

const QUICK_ICON: Record<QuickAction, string> = {
  recover: 'refresh',
  handle: 'message',
  review: 'checkCircle',
  'open-session': 'terminal',
}

function chip(label: string, tone: string, title?: string) {
  return h('span', { className: 'dshwd-chip dshwd-chip-sm' + (tone ? ' dshwd-' + tone : ''), title: title || label }, label)
}

function alertText(t: any, kind: string, tv: TaskView, pendingKind: string, health: SessionHealth | null, stalledDays?: number): string {
  switch (kind) {
    case 'recovery':
      return t.attentionRecovery
    case 'pending':
      return pendingLabel(t, pendingKind)
    case 'broken':
      return t.attentionBroken
    case 'stalled':
      return String(t.attentionStalledDays).replace('{n}', String(stalledDays || 0))
    case 'post-merge':
      return postMergeLabel(t, Number((tv.snapshot && tv.snapshot.postMergeAhead) || 0))
    case 'session':
      if (!health) return t.sessionIdle
      return health.kind === 'interrupted' ? t.sessionInterrupted : t.sessionError
    default:
      return ''
  }
}

function alertTone(kind: string): string {
  if (kind === 'broken' || kind === 'session') return 'err'
  return 'warn'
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
  const extras = attention.extraAlerts.filter((kind) => kind !== 'pending' && !(kind === 'session' && health))
  const open = moreOpen === task.id
  const quick = attention.quickAction

  const chips = [chip(pendingKind ? pendingLabel(t, pendingKind) : boardStatusLabel(t, status), pendingKind ? 'warn' : status.chip)]
  if (task.sessionId && !pendingKind) {
    if (health && !running) {
      chips.push(
        chip(
          health.kind === 'interrupted' ? t.sessionInterrupted : t.sessionError,
          health.kind === 'interrupted' ? 'warn' : 'err',
          (health.kind === 'interrupted' ? t.sessionInterruptedHint : t.sessionErrorHint) + (health.message ? ' · ' + health.message : ''),
        ),
      )
    } else {
      chips.push(chip(running ? t.sessionRunning : t.sessionIdle, running ? 'accent' : ''))
    }
  }
  const primary = attention.primaryAlert
  if (task.priority === 'high') chips.push(chip(t.priorityHigh, 'warn'))
  else if (task.priority === 'low') chips.push(chip(t.priorityLow, 'weak'))

  const estimate = parseEstimate(task.estimate)
  if (estimate.ok && estimate.value != null) chips.push(chip(fill(t.taskEstimatePoints, { n: estimate.value }), '', t.taskEstimate))

  const deps = props.depsOf ? props.depsOf(task) : null
  if (deps && deps.blocked) {
    chips.push(chip(fill(t.taskDepsBlocked, { n: deps.open.length }), 'warn', deps.open.map((item) => item.title).join(', ')))
  }

  const due = dueStateOf(task.dueAt)
  if (due && due.kind === 'overdue') {
    chips.push(chip(String(t.taskDueOverdue).replace('{n}', String(due.days)), 'err', t.taskDueHint))
  } else if (due && due.kind === 'today') {
    chips.push(chip(t.taskDueToday, 'warn', t.taskDueHint))
  } else if (due && due.kind === 'soon') {
    chips.push(chip(String(t.taskDueSoon).replace('{n}', String(due.days)), 'warn', t.taskDueHint))
  }

  if (isWorkTiming(task)) {
    const startedAt = new Date(Number(task.workStartedAt))
    const clock = pad2(startedAt.getHours()) + ':' + pad2(startedAt.getMinutes())
    chips.push(chip(t.taskWorkTiming, 'accent', fill(t.taskWorkTimingHint, { time: clock })))
  }

  const tags: string[] = Array.isArray(task.tags) ? task.tags : []
  const tagsTitle = tags.join(', ')
  if (tags.length) {
    chips.push(chip(tags.slice(0, 2).map((tag) => '#' + tag).join(' '), 'tag', tagsTitle))
    if (tags.length > 2) chips.push(chip('+' + String(tags.length - 2), 'tag', tagsTitle))
  }
  if (primary && primary !== 'pending' && primary !== 'session') {
    chips.push(chip(alertText(t, primary, tv, pendingKind, health, attention.stalledDays), alertTone(primary)))
  }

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
      h('div', { className: 'dshwd-item-chips' }, chips),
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
      extras.length
        ? h(
            'button',
            {
              ref: open ? moreBtnRef : undefined,
              type: 'button',
              className: 'dshwd-item-action' + (open ? ' dshwd-item-action-on' : ''),
              title: t.moreStates,
              'aria-label': t.moreStates + (active ? ' · ' + task.title : ''),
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
          extras.map((kind) =>
            h(
              'div',
              { key: kind, className: 'dshwd-more-item' + (kind === 'broken' || kind === 'session' ? ' dshwd-more-item-err' : '') },
              h(Icon, { name: kind === 'broken' || kind === 'session' ? 'alert' : 'clock' }),
              h('span', null, alertText(t, kind, tv, pendingKind, health, attention.stalledDays)),
            ),
          ),
        )
      : null,
  )
}
