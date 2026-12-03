import { h } from '../ui'
import { relTime } from '../format'
import { acceptanceHintFor, criteria, criteriaProgress, shortSha } from '../model'
import { buildTaskLifecycle, lifecycleCycleDays, lifecycleLabelKey } from '../task-lifecycle'
import { TaskMetaSection } from './meta'
import type { StageProps } from './types'

/**
 * Derived lifecycle timeline: publish, pin, merge, clean, archive and a
 * "last updated" row only when it is clearly later than the rest.
 */
function TaskLifecycleSection(props: StageProps) {
  const { t } = props
  const task = props.taskView.task
  const events = buildTaskLifecycle(task)
  const days = lifecycleCycleDays(task)
  const cycle = days == null ? null : String(t.lifecycleCycle).replace('{n}', days.toFixed(1))
  return h(
    'section',
    { className: 'dshwd-block dshwd-lifecycle' },
    h(
      'div',
      { className: 'dshwd-block-head' },
      h('div', { className: 'dshwd-block-label' }, t.taskLifecycle),
      cycle ? h('span', { className: 'dshwd-chip dshwd-chip-sm' }, cycle) : null,
    ),
    events.length
      ? h(
          'ul',
          { className: 'dshwd-lifecycle-list' },
          events.map((event) =>
            h(
              'li',
              { key: event.kind, className: 'dshwd-lifecycle-item' },
              h('span', { className: 'dshwd-lifecycle-dot', 'aria-hidden': 'true' }),
              h('span', { className: 'dshwd-lifecycle-label' }, t[lifecycleLabelKey(event.kind)]),
              event.commit ? h('span', { className: 'dshwd-lifecycle-sha dshwd-mono' }, shortSha(event.commit)) : null,
              h(
                'span',
                {
                  className: 'dshwd-lifecycle-time',
                  title: new Date(event.at).toLocaleString(),
                },
                relTime(event.at, t),
              ),
            ),
          ),
        )
      : h('div', { className: 'dshwd-hint' }, t.lifecycleEmpty),
  )
}

export function Overview(props: StageProps) {
  const { t } = props
  const status = props.taskView.snapshot.status
  const items = criteria(props.taskView.task, status)
  const progress = criteriaProgress(items)
  const readOnly = status === 'merged' || status === 'cleaned'
  const toggle = readOnly ? undefined : props.onToggleCriterion
  const progressText =
    progress.missing === 0
      ? String(t.boardCriteriaAllDone)
      : String(t.boardCriteriaProgress).replace('{n}', String(progress.checked)).replace('{total}', String(progress.total))
  const progressPct = progress.total > 0 ? Math.round((progress.checked / progress.total) * 100) : 0
  const hint = acceptanceHintFor(t, status, Number(props.taskView.snapshot.postMergeAhead) || 0)

  return h(
    'div',
    { className: 'dshwd-bento-grid' },
    h(
      'div',
      { className: 'dshwd-bento-main' },
      h(
        'section',
        { className: 'dshwd-block' },
        h('div', { className: 'dshwd-block-label' }, t.taskDescription),
        h('div', { className: 'dshwd-prose' }, props.taskView.task.description || '—'),
      ),
      h(
        'section',
        { className: 'dshwd-block' },
        h(
          'div',
          { className: 'dshwd-block-head' },
          h('div', { className: 'dshwd-block-label' }, items.length ? `${t.acceptanceCriteria} · ${progressText}` : t.acceptanceCriteria),
          props.onCopyReport || props.onDownloadReport
            ? h(
                'div',
                { className: 'dshwd-block-actions' },
                props.onCopyReport
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
                        disabled: !!props.reportBusy,
                        title: props.reportBusy ? t.working : t.reportCopy,
                        onClick: props.onCopyReport,
                      },
                      t.reportCopy,
                    )
                  : null,
                props.onDownloadReport
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
                        disabled: !!props.reportBusy,
                        title: props.reportBusy ? t.working : t.reportDownload,
                        onClick: props.onDownloadReport,
                      },
                      t.reportDownload,
                    )
                  : null,
              )
            : null,
        ),
        items.length
          ? h(
              'div',
              { className: 'dshwd-criteria-progress', role: 'progressbar', 'aria-valuenow': progressPct, 'aria-valuemin': 0, 'aria-valuemax': 100 },
              h('i', { style: { width: progressPct + '%' } }),
            )
          : null,
        items.length
          ? h(
              'div',
              { className: 'dshwd-check-list' },
              items.map((item, i) =>
                toggle
                  ? h(
                      'label',
                      { key: i, className: 'dshwd-check-item dshwd-check-toggle' + (item.checked ? ' dshwd-check-done' : '') },
                      h('input', {
                        type: 'checkbox',
                        checked: item.checked,
                        disabled: !!props.criteriaBusy,
                        onChange: () => toggle(item.text, !item.checked),
                      }),
                      h('span', null, item.text),
                    )
                  : h(
                      'div',
                      { key: i, className: 'dshwd-check-item dshwd-check-readonly' },
                      h('span', { className: 'dshwd-check-box' + (item.checked ? '' : ' dshwd-todo'), 'aria-hidden': 'true' }, item.checked ? '✓' : ''),
                      h('span', null, item.text),
                    ),
              ),
            )
          : h('div', { className: 'dshwd-hint' }, t.boardNoCriteria),
        hint ? h('div', { className: 'dshwd-hint', style: { marginTop: '8px' } }, hint) : null,
      ),
    ),
    h(
      'div',
      { className: 'dshwd-bento-side' },
      h(TaskMetaSection, props),
      h(TaskLifecycleSection, props),
    ),
  )
}
