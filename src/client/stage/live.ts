import { React, h } from '../ui'
import { fmtK, pad2 } from '../format'
import { QUICK_PROMPTS, quickPromptDisabledReason, quickPromptReasonKey, quickPromptText } from '../quick-prompts'
import { fallbackEntries } from '../timeline'
import {
  entryTag,
  entryTitle,
  liveStatsText,
  modelLabel,
  modelLabelFull,
  nearBottom,
  pressurePercent,
  readLive,
  shouldFollowLive,
  stepStatusLabel,
  tokenSummary,
} from '../live-session'
import type { StageProps } from './types'

export function Live(props: StageProps) {
  const { t } = props
  const bodyRef = React.useRef(null)
  const live = readLive(props.live)
  const [showAll, setShowAll] = React.useState(false)
  const [prompt, setPrompt] = React.useState('')
  const [sending, setSending] = React.useState(false)
  const followRef = React.useRef({ session: props.sessionId, nearBottom: true })

  const readScroll = () => {
    const el: any = bodyRef.current
    if (!el) return null
    return nearBottom({ scrollTop: el.scrollTop, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight })
  }
  const onLogScroll = () => {
    const atBottom = readScroll()
    if (atBottom !== null) followRef.current = { session: props.sessionId, nearBottom: atBottom }
  }

  React.useEffect(() => {
    setShowAll(false)
  }, [props.sessionId])
  React.useEffect(() => {
    setPrompt('')
  }, [props.sessionId])
  React.useEffect(() => {
    const el: any = bodyRef.current
    const prev = followRef.current
    const sessionChanged = prev.session !== props.sessionId
    if (!el) {
      followRef.current = { session: props.sessionId, nearBottom: prev.nearBottom }
      return
    }
    if (!shouldFollowLive({ sessionChanged, nearBottom: prev.nearBottom })) {
      followRef.current = { session: props.sessionId, nearBottom: false }
      return
    }
    el.scrollTop = el.scrollHeight
    followRef.current = { session: props.sessionId, nearBottom: true }
  }, [props.entries.length, props.sessionId])

  if (!props.sessionId) {
    return h(
      'div',
      { className: 'dshwd-measure' },
      h(
        'div',
        { className: 'dshwd-stream' },
        h('div', { className: 'dshwd-stream-head' }, h('span', { className: 'dshwd-mono' }, String(t.sessionInfo) + ' —')),
        h(
          'div',
          { className: 'dshwd-empty', style: { minHeight: '160px' } },
          h('div', { className: 'dshwd-empty-title' }, t.noSession),
          h('div', { className: 'dshwd-hint' }, t.boardNoSessionHint),
          h('button', { className: 'dshwd-btn dshwd-btn-outline', onClick: props.onStartSession }, t.startAgent),
        ),
      ),
    )
  }

  const history = props.entries.length ? props.entries : fallbackEntries(live ? live.turns : [])
  const historySteps = new Set(history.map((entry) => entry.stepKey).filter(Boolean)).size
  const modelText = modelLabel(live && live.model) || history.find((entry) => entry.model)?.model || '—'
  const modelFull = modelLabelFull(live && live.model) || modelText
  const statsText = live || historySteps ? liveStatsText(live && live.stats, historySteps, t) : '—'
  const tokenText = tokenSummary(live && live.tokens, t)
  const todos = (live && live.todos) || []
  const pct = pressurePercent(live && live.pressure)
  const cache = live && live.tokens ? fmtK(live.tokens.cacheReadTokens) : null
  const RECENT_STEPS = 5
  const visible = showAll ? history : history.slice(-RECENT_STEPS)
  const offset = showAll ? 0 : Math.max(0, history.length - RECENT_STEPS)
  const block = quickPromptDisabledReason({ hasSession: !!props.sessionId, pendingKind: props.pendingKind, busy: props.promptBusy })
  const canSend = !!props.onSendPrompt && !block && !sending && !!prompt.trim()
  const send = async () => {
    if (!canSend || !props.onSendPrompt) return
    setSending(true)
    try {
      await props.onSendPrompt(prompt)
      setPrompt('')
    } catch {
      /* keep the draft */
    } finally {
      setSending(false)
    }
  }
  const promptHint = block ? String(t[quickPromptReasonKey(block)] || '') : props.running ? t.quickPromptQueued : ''

  return h(
    'div',
    { className: 'dshwd-measure' },
    h(
      'div',
      { className: 'dshwd-live-bar' },
      h('span', { className: 'dshwd-live-stat' }, h('span', { className: 'dshwd-live-bar-k' }, t.liveModel), h('strong', { className: 'dshwd-mono', title: modelFull }, modelText)),
      h('span', { className: 'dshwd-live-stat dshwd-mono' }, statsText),
      tokenText ? h('span', { className: 'dshwd-live-stat dshwd-mono' }, tokenText) : null,
      h('span', { className: 'dshwd-live-bar-grow' }),
      history.length > RECENT_STEPS
        ? h(
            'button',
            {
              className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
              onClick: () => setShowAll((v: boolean) => !v),
            },
            showAll ? t.collapseAll : String(t.showRecentSteps).replace('{n}', String(RECENT_STEPS)),
          )
        : null,
      props.running && props.onAbortSession
        ? h(
            'button',
            {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-danger-ghost dshwd-btn-mini',
              disabled: props.commandBusy === 'abort',
              onClick: props.onAbortSession,
            },
            t.abortTurn,
          )
        : null,
      h('button', { className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini', onClick: props.onOpenSession }, t.openInSession),
    ),
    h(
      'div',
      { className: 'dshwd-live-grid' },
      h(
        'div',
        { ref: bodyRef, className: 'dshwd-live-log', onScroll: onLogScroll },
        !props.entriesReady
          ? h('div', { className: 'dshwd-hint' }, t.loading)
          : visible.length
            ? visible.map((entry, index) =>
                h(
                  'details',
                  { key: entry.id || index, className: 'dshwd-step dshwd-step--' + entry.kind },
                  h(
                    'summary',
                    { className: 'dshwd-step-head' },
                    h('span', { className: 'dshwd-step-gutter dshwd-mono' }, pad2(offset + index + 1)),
                    h('span', { className: 'dshwd-step-tag' }, entryTag(entry, t)),
                    h('span', { className: 'dshwd-step-title', title: entry.detail || entryTitle(entry, t) }, entryTitle(entry, t)),
                    entry.meta ? h('span', { className: 'dshwd-step-meta dshwd-mono' }, entry.meta) : null,
                    entry.status
                      ? h(
                          'span',
                          {
                            className:
                              'dshwd-step-status ' +
                              (entry.status === 'error' ? 'dshwd-text-err' : entry.status === 'running' ? 'dshwd-text-warn' : 'dshwd-text-ok'),
                          },
                          stepStatusLabel(entry.status, t),
                        )
                      : null,
                  ),
                  h('div', { className: 'dshwd-step-body' }, entry.detail || '—'),
                ),
              )
            : h(
                'div',
                { className: 'dshwd-step' },
                h(
                  'div',
                  { className: 'dshwd-step-head' },
                  h('span', { className: 'dshwd-step-gutter dshwd-mono' }, '—'),
                  h('span', { className: 'dshwd-step-title' }, t.noTurns),
                ),
              ),
      ),
      h(
        'div',
        { className: 'dshwd-live-side' },
        h(
          'div',
          { className: 'dshwd-live-side-block' },
          h('div', { className: 'dshwd-live-side-title' }, t.liveTodos),
          todos.length
            ? h(
                'ul',
                { className: 'dshwd-todo-mini' },
                todos.slice(0, 10).map((todo: any, i: number) => {
                  const done = !!todo && todo.status === 'completed'
                  return h(
                    'li',
                    { key: i, className: done ? 'dshwd-done' : '' },
                    h('span', { className: 'dshwd-todo-mark', 'aria-hidden': 'true' }, done ? '✓' : ''),
                    h('span', null, String((todo && todo.content) || '')),
                  )
                }),
              )
            : h('div', { className: 'dshwd-hint' }, '—'),
        ),
        h(
          'div',
          { className: 'dshwd-live-side-block' },
          h('div', { className: 'dshwd-live-side-title' }, t.livePressure),
          h(
            'div',
            { className: 'dshwd-meter-row' },
            h('span', { className: 'dshwd-mono' }, pct === null ? '—' : pct + '%'),
            h('span', { className: 'dshwd-hint' }, cache ? cache + ' ' + t.liveTokensCache : ''),
          ),
          h(
            'div',
            { className: 'dshwd-meter', role: 'img', 'aria-label': t.livePressure + ' ' + (pct === null ? '—' : pct + '%') },
            h('i', { style: { width: (pct === null ? 0 : pct) + '%' } }),
          ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'dshwd-prompt' },
      h(
        'div',
        { className: 'dshwd-prompt-chips' },
        h('span', { className: 'dshwd-prompt-title' }, t.quickPromptTitle),
        QUICK_PROMPTS.map((item) =>
          h(
            'button',
            {
              key: item.key,
              type: 'button',
              className: 'dshwd-prompt-chip',
              disabled: !!block,
              onClick: () => setPrompt(quickPromptText(item.key, props.taskView.task)),
            },
            t[item.label],
          ),
        ),
      ),
      h(
        'div',
        { className: 'dshwd-prompt-box' },
        h('textarea', {
          className: 'dshwd-prompt-input',
          rows: 3,
          value: prompt,
          placeholder: t.quickPromptPlaceholder,
          disabled: !!block,
          'aria-label': t.quickPromptTitle,
          onChange: (e: any) => setPrompt(e.target.value),
          onKeyDown: (e: any) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault()
              void send()
            }
          },
        }),
        h(
          'div',
          { className: 'dshwd-prompt-foot' },
          h('span', { className: 'dshwd-hint' }, promptHint),
          h(
            'button',
            {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-outline',
              disabled: !canSend,
              title: block ? String(t[quickPromptReasonKey(block)] || '') : undefined,
              onClick: () => void send(),
            },
            t.quickPromptSend,
          ),
        ),
      ),
    ),
  )
}
