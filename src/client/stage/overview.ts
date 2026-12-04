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

function AcceptanceSection(props: StageProps) {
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
  const hint = acceptanceHintFor(t, status, Number(props.taskView.snapshot.postMergeAhead) || 0)

  return h(
    'section',
    { className: 'dshwd-block dshwd-acceptance' },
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
          { className: 'dshwd-check-progress', 'aria-hidden': 'true' },
          items.map((item, i) =>
            h('span', {
              key: i,
              className: 'dshwd-check-segment' + (item.checked ? ' dshwd-check-segment-on' : ''),
            }),
          ),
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
  )
}

function TaskCommandsSection(props: StageProps) {
  const { t } = props
  const task = props.taskView.task
  const cleaned = props.taskView.snapshot.status === 'cleaned'
  const copied = Array.isArray(task.copiedFiles) ? task.copiedFiles : []
  const setup = task.setupResult
  const verify = task.lastVerify
  const hasSetup = !!(props.projectSetupCommand || copied.length || setup)
  const hasVerify = !!(props.projectVerifyCommand || verify)
  if (!hasSetup && !hasVerify) return null
  const stale = !!(verify && props.headSha && verify.headSha && verify.headSha !== props.headSha)
  return h(
    'section',
    { className: 'dshwd-block' },
    h(
      'div',
      { className: 'dshwd-block-head' },
      h('div', { className: 'dshwd-block-label' }, t.taskCommands),
      h(
        'div',
        { className: 'dshwd-block-actions', style: { display: 'flex', gap: '6px' } },
        hasSetup && props.onRunSetup && !cleaned
          ? h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-mini', disabled: !!props.commandBusy, onClick: props.onRunSetup }, props.commandBusy === 'setup' ? t.runningCommand : t.rerunSetup)
          : null,
        hasVerify && props.onRunVerify && !cleaned
          ? h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-mini', disabled: !!props.commandBusy, onClick: props.onRunVerify }, props.commandBusy === 'verify' ? t.runningCommand : t.runVerifyBtn)
          : null,
      ),
    ),
    copied.length ? h('div', { className: 'dshwd-hint', style: { marginBottom: '6px' } }, `${t.copiedFilesLabel}：${copied.join(', ')}`) : null,
    setup
      ? h(
          'div',
          { style: { padding: '8px 10px', border: '1px solid var(--line)', borderRadius: '8px', background: 'var(--bg-elevated)', marginBottom: '6px' } },
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
            h('span', { className: 'dshwd-chip dshwd-chip-sm ' + (setup.status === 'ok' ? 'dshwd-ok' : 'dshwd-err') }, setup.status === 'ok' ? t.taskSetupOk : t.taskSetupErr),
            h('code', { className: 'dshwd-mono', style: { fontSize: '11px' } }, setup.command),
            h('span', { className: 'dshwd-hint' }, relTime(setup.at, t)),
          ),
          setup.output
            ? h('details', { style: { marginTop: '4px' } }, h('summary', { className: 'dshwd-hint', style: { cursor: 'pointer' } }, t.viewCommandOutput), h('pre', { className: 'dshwd-diff-pre', style: { marginTop: '6px' } }, setup.output))
            : null,
        )
      : null,
    verify
      ? h(
          'div',
          { style: { padding: '8px 10px', border: '1px solid var(--line)', borderRadius: '8px', background: 'var(--bg-elevated)' } },
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
            h('span', { className: 'dshwd-chip dshwd-chip-sm ' + (verify.status === 'ok' ? (stale ? 'dshwd-warn' : 'dshwd-ok') : 'dshwd-err') }, verify.status === 'ok' ? (stale ? t.taskVerifyStale : t.taskVerifyOk) : t.taskVerifyErr),
            h('code', { className: 'dshwd-mono', style: { fontSize: '11px' } }, verify.command),
            verify.headSha ? h('span', { className: 'dshwd-mono dshwd-hint' }, shortSha(verify.headSha)) : null,
            h('span', { className: 'dshwd-hint' }, relTime(verify.at, t)),
          ),
          verify.output
            ? h('details', { style: { marginTop: '4px' } }, h('summary', { className: 'dshwd-hint', style: { cursor: 'pointer' } }, t.viewCommandOutput), h('pre', { className: 'dshwd-diff-pre', style: { marginTop: '6px' } }, verify.output))
            : null,
        )
      : hasVerify
        ? h('div', { className: 'dshwd-hint' }, t.taskVerifyNever)
        : null,
  )
}

export function Overview(props: StageProps) {
  const { t } = props
  return h(
    'div',
    { className: 'dshwd-measure' },
    h(AcceptanceSection, props),
    h(TaskCommandsSection, props),
    h(
      'section',
      { className: 'dshwd-block' },
      h('div', { className: 'dshwd-block-label' }, t.taskDescription),
      h('div', { className: 'dshwd-prose' }, props.taskView.task.description || '—'),
    ),
    h(TaskMetaSection, props),
    h(TaskLifecycleSection, props),
  )
}
