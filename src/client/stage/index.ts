import { h } from '../ui'
import { iconSvg } from '../icons'
import { relTime, taskStamp } from '../format'
import { boardStatus, boardStatusLabel, commitRangeText, diffCount, shortSha } from '../model'
import { pendingLabel } from '../status'
import { postMergeCount, reviewStaleCount } from '../review-surfaces'
import { isWorkTiming } from '../../task-timer'
import { workTotalText } from '../work-format'
import { actionButton, tabButton, type BoardTab, type StageProps } from './types'
import { Overview } from './overview'
import { Live } from './live'
import { Diff } from './diff'

export type { BoardTab, StageProps }

function LifecycleTrack(props: { t: any; statusKey: string }) {
  const { t, statusKey } = props
  const steps = [
    { key: 'ready', label: '01 ' + t.ready },
    { key: 'developing', label: '02 ' + t.developing },
    { key: 'review', label: '03 ' + t.review },
    { key: 'merged', label: '04 ' + t.merged },
    { key: 'cleaned', label: '05 ' + t.cleaned },
  ]
  const rankMap: Record<string, number> = { ready: 0, developing: 1, reviewing: 2, review: 2, merged: 3, cleaned: 4, broken: 1 }
  const currentIdx = rankMap[statusKey] ?? 0
  return h(
    'ol',
    { className: 'dshwd-life-track', 'aria-label': t.taskLifecycle },
    steps.map((step, i) => {
      const state = i < currentIdx ? 'done' : i === currentIdx ? (statusKey === 'broken' ? 'err' : 'active') : 'todo'
      return h(
        'li',
        { key: step.key, className: 'dshwd-life-seg dshwd-life-seg--' + state },
        h('div', { className: 'dshwd-life-bar', 'aria-hidden': 'true' }),
        h('span', { className: 'dshwd-life-lbl' }, step.label),
      )
    }),
  )
}

export function Stage(props: StageProps) {
  const { t, taskView, ctas } = props
  const isZh = String(t.publish || '').includes('发布')
  const task = taskView.task
  const status = boardStatus(taskView.snapshot.status, props.running)
  const pendingKind = props.pendingKind || ''
  const health = props.health && !props.running ? props.health : null
  const sessionTone = health ? (health.kind === 'interrupted' ? 'warn' : 'err') : props.running ? 'accent' : ''
  const sessionLabel = health
    ? health.kind === 'interrupted'
      ? t.sessionInterrupted
      : t.sessionError
    : props.running
      ? t.sessionRunning
      : t.sessionIdle
  const updated = taskStamp(task, taskView.snapshot)
  const count = diffCount(props.diff)
  const postMerge = postMergeCount(taskView.snapshot)
  const reviewStale = reviewStaleCount(status.key, taskView.snapshot)
  const cleanedNow = taskView.snapshot.status === 'cleaned'
  const timing = isWorkTiming(task)

  const blockerTexts: string[] = []
  const seenBlockers = new Set<string>()
  const visibleActions: Array<string | null | undefined> = [
    ctas.primary && ctas.primary.action,
    ctas.secondary && ctas.secondary.action,
    postMerge > 0 ? 'merge' : null,
  ]
  for (const action of visibleActions) {
    if (!action) continue
    const list = props.actionReasons && props.actionReasons[action]
    if (!Array.isArray(list)) continue
    for (const text of list) {
      const value = String(text || '')
      if (!value || seenBlockers.has(value)) continue
      seenBlockers.add(value)
      blockerTexts.push(value)
    }
  }

  const notices = h(
    'div',
    null,
    taskView.snapshot.status === 'reviewing'
      ? h(
          'div',
          { className: 'dshwd-notice dshwd-alert dshwd-alert-info', role: 'status' },
          h('div', { className: 'dshwd-notice-text' }, h('div', { className: 'dshwd-hint' }, String(t.reviewDetachedHint).replace('{sha}', shortSha(props.headSha)))),
        )
      : null,
    props.partial
      ? h(
          'div',
          { className: 'dshwd-notice dshwd-alert dshwd-alert-warn', role: 'status' },
          h(
            'div',
            { className: 'dshwd-notice-text' },
            h('div', { className: 'dshwd-notice-title' }, t.publishPartialTitle),
            h('div', { className: 'dshwd-hint' }, props.partial.message),
          ),
          h(
            'div',
            { className: 'dshwd-notice-actions' },
            !task.sessionId ? h('button', { className: 'dshwd-btn', onClick: () => props.onAction('create') }, t.createSession) : null,
            h('button', { className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-copy', title: t.close, 'aria-label': t.close, onClick: props.onDismissPartial }, '×'),
          ),
        )
      : null,
    blockerTexts.length
      ? h(
          'div',
          { className: 'dshwd-notice dshwd-alert dshwd-alert-warn', role: 'status' },
          h(
            'div',
            { className: 'dshwd-notice-text' },
            h('div', { className: 'dshwd-notice-title' }, t.boardBlockersTitle),
            h('ul', { className: 'dshwd-blocker-list' }, blockerTexts.map((text, i) => h('li', { key: i }, text))),
          ),
        )
      : null,
    postMerge > 0
      ? h(
          'div',
          { className: 'dshwd-notice dshwd-alert dshwd-alert-warn' },
          h(
            'div',
            { className: 'dshwd-notice-text' },
            h('div', { className: 'dshwd-notice-title' }, String(t.postMergeTitle).replace('{n}', String(postMerge))),
            h('div', { className: 'dshwd-hint' }, String(t.postMergeHint).replace('{n}', String(postMerge))),
          ),
          cleanedNow
            ? null
            : h(
                'div',
                { className: 'dshwd-notice-actions' },
                actionButton(t, 'merge', 'mergeAgain', props, false),
                actionButton(t, 'continue', 'continueTask', props, false),
              ),
        )
      : null,
    reviewStale > 0
      ? h(
          'div',
          { className: 'dshwd-notice dshwd-alert dshwd-alert-warn' },
          h(
            'div',
            { className: 'dshwd-notice-text' },
            h('div', { className: 'dshwd-notice-title' }, t.reviewStaleTitle),
            h('div', { className: 'dshwd-hint' }, String(t.reviewStaleHint).replace('{n}', String(reviewStale))),
          ),
        )
      : null,
    props.notice
      ? h(
          'div',
          { className: 'dshwd-notice dshwd-alert', role: 'alert' },
          h('span', { className: 'dshwd-notice-text' }, props.notice.message),
          h('button', { className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-copy', title: t.close, 'aria-label': t.close, onClick: props.onDismissNotice }, '×'),
        )
      : null,
  )

  const cockpitActive = props.tab === 'overview' && !!props.splitLive

  return h(
    'main',
    { className: 'dshwd-stage' },
    h(
      'header',
      { className: 'dshwd-stage-head' },
      /* Single integrated route strip — zero separate topbar! */
      h(
        'div',
        { className: 'dshwd-hero-route' },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 } },
          props.narrow
            ? h(
                'button',
                {
                  className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
                  title: t.backToList,
                  'aria-label': t.backToList,
                  onClick: props.onBackToList || props.onToggleRail,
                },
                '‹ ',
                t.backToList,
              )
            : null,
          h(
            'div',
            { className: 'dshwd-breadcrumb' },
            h('span', null, props.projectName),
            h('span', null, '/'),
            h('strong', { className: 'dshwd-mono' }, task.branch || '—'),
            h('span', null, '/'),
            h('span', { className: 'dshwd-mono' }, task.baseBranch),
          ),
        ),
        h(
          'div',
          { className: 'dshwd-hero-route-right' },
          props.onTimer
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'dshwd-btn dshwd-btn-mini dshwd-btn-outline',
                  disabled: !!props.metaBusy,
                  title: timing ? String(t.taskWorkHint) : String(t.boardAcceptanceRun),
                  onClick: () => {
                    void props.onTimer!(timing ? 'stop' : 'start').catch(() => {})
                  },
                },
                h(
                  'span',
                  { style: { display: 'inline-flex', alignItems: 'center', gap: '5px' } },
                  iconSvg(timing ? 'pause' : 'play', 14),
                  h('span', { className: 'dshwd-mono' }, workTotalText(t, task)),
                  timing ? null : h('span', null, t.boardAcceptanceRun),
                ),
              )
            : null,
          props.narrow
            ? h(
                'button',
                {
                  className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
                  title: t.boardCollapseRight,
                  'aria-label': t.boardInspector,
                  'aria-expanded': props.inspectorHidden ? 'false' : 'true',
                  onClick: props.onToggleInspector,
                },
                iconSvg('panelRight', 14),
                t.boardInspector,
              )
            : null,
        ),
      ),

      h(
        'div',
        { className: 'dshwd-stage-title-row' },
        h(
          'div',
          { style: { minWidth: '0' } },
          h('h1', { className: 'dshwd-stage-title' }, task.title),
          h(
            'div',
            { className: 'dshwd-stage-sub' },
            h(
              'span',
              { className: 'dshwd-chip ' + (status.chip ? 'dshwd-' + status.chip : '') },
              h('span', { className: 'dshwd-dot dshwd-' + status.dot, style: { width: '5px', height: '5px' } }),
              boardStatusLabel(t, status),
            ),
            pendingKind ? h('span', { className: 'dshwd-chip dshwd-warn' }, pendingLabel(t, pendingKind)) : null,
            task.sessionId
              ? h(
                  'span',
                  {
                    className: 'dshwd-chip' + (sessionTone ? ' dshwd-' + sessionTone : ''),
                    title: health
                      ? (health.kind === 'interrupted' ? t.sessionInterruptedHint : t.sessionErrorHint) + (health.message ? ' · ' + health.message : '')
                      : undefined,
                  },
                  sessionLabel,
                )
              : null,
            pendingKind && task.sessionId
              ? h('button', { className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini', title: t.handlePending, onClick: props.onOpenSession }, t.handlePending)
              : null,
            h(
              'span',
              {
                className: 'dshwd-mono',
                style: { color: 'var(--text-3)', fontSize: '11px' },
                title: commitRangeText(t, { baseSha: props.baseSha, headSha: props.headSha, merged: taskView.snapshot.merged, baseBranch: task.baseBranch }),
              },
              h(
                'span',
                { style: { display: 'inline-flex', alignItems: 'center', gap: '7px' } },
                h('span', null, commitRangeText(t, { baseSha: props.baseSha, headSha: props.headSha, merged: taskView.snapshot.merged, baseBranch: task.baseBranch })),
                h('span', null, relTime(updated, t)),
              ),
            ),
          ),
        ),
        h(
          'div',
          { style: { display: 'flex', gap: '7px', flexShrink: '0' } },
          ctas.secondary ? actionButton(t, ctas.secondary.action, ctas.secondary.label, props, false) : null,
          actionButton(t, ctas.primary.action, ctas.primary.label, props, true),
        ),
      ),

      h(LifecycleTrack, { t, statusKey: status.key }),

      h(
        'div',
        { className: 'dshwd-tabs-bar' },
        h(
          'nav',
          { className: 'dshwd-tabs', 'aria-label': t.boardTabs },
          tabButton('overview', t.boardOverviewTab, props),
          tabButton('live', t.liveSession, props),
          h(
            'button',
            {
              key: 'diff',
              className: 'dshwd-tab' + (props.tab === 'diff' ? ' dshwd-active' : ''),
              'aria-current': props.tab === 'diff' ? 'page' : undefined,
              onClick: () => props.onTab('diff'),
            },
            t.codeChanges,
            h('span', { className: 'dshwd-mono', style: { fontSize: '11px', color: 'var(--text-3)' } }, String(count)),
          ),
        ),
        props.tab === 'overview' && props.onToggleSplitLive
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshwd-split-btn' + (props.splitLive ? ' dshwd-on' : ''),
                'aria-pressed': props.splitLive ? 'true' : 'false',
                title: isZh ? '快捷键 L：在概览右侧并排监看实时会话' : 'Shortcut L: Dock Live Agent stream beside Overview',
                onClick: props.onToggleSplitLive,
              },
              iconSvg('panels', 14),
              isZh ? '同屏监看实时流' : 'Split Live',
            )
          : null,
      ),
    ),

    cockpitActive
      ? h(
          'div',
          { className: 'dshwd-stage-body dshwd-cockpit' },
          h('div', { className: 'dshwd-cockpit-left' }, notices, h(Overview, props)),
          h('div', { className: 'dshwd-cockpit-live' }, h(Live, props)),
        )
      : h(
          'div',
          { className: 'dshwd-stage-body' },
          notices,
          props.tab === 'overview' ? h(Overview, props) : props.tab === 'live' ? h(Live, props) : h(Diff, props),
        ),
  )
}
