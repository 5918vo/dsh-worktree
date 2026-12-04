/**
 * Typed confirmation and stash-diff modal components for the workbench board.
 */

import { React, h } from '../ui'
import { useDialogFocus } from '../dialog-focus'
import type { ConfirmSection } from '../review-surfaces'

let dialogSeq = 0

export interface ConfirmCheck {
  key: string
  label: string
  hint?: string
  checked?: boolean
  disabled?: boolean
  dependsOn?: string
}

export interface ConfirmSelect {
  label: string
  options: Array<{ value: string; label: string }>
  defaultValue: string
}

export interface ConfirmState {
  title: string
  body: string
  /** Structured facts (branch, baseline, commits...) shown above the checks. */
  details?: ConfirmDetail[]
  /** Grouped facts; wins over `details` when both are given. */
  sections?: ConfirmSection[]
  label: string
  danger?: boolean
  checks?: ConfirmCheck[]
  /** Optional single-select control (e.g. merge strategy). */
  select?: ConfirmSelect
  /** Long pre-formatted text (e.g. the exact prompt to be sent). */
  pre?: string
  /** Label override for the primary button, computed from the ticked checks. */
  labelFor?: (values: Record<string, boolean>) => string
  /** Failure from the last attempt; the dialog stays open until it is fixed. */
  error?: string
  run: (values: Record<string, boolean>, selected?: string) => Promise<void> | void
}

export interface ConfirmDetail {
  label: string
  value: string
  mono?: boolean
}

export interface StashViewState {
  sha: string
  patch: string
  loading: boolean
  error: string
}

export interface ConfirmDialogProps {
  t: Record<string, any>
  title: string
  body: string
  details?: ConfirmDetail[]
  sections?: ConfirmSection[]
  label: string
  danger?: boolean
  checks?: ConfirmCheck[]
  select?: ConfirmSelect
  pre?: string
  labelFor?: (values: Record<string, boolean>) => string
  error?: string
  busy: boolean
  onCancel: () => void
  onConfirm: (values: Record<string, boolean>, selected?: string) => void
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { t } = props
  const checks: ConfirmCheck[] = Array.isArray(props.checks) ? props.checks : []
  const [values, setValues] = React.useState(() => {
    const init: Record<string, boolean> = {}
    for (const c of checks) init[c.key] = !!c.checked
    return init
  })
  const [selected, setSelected] = React.useState(() => (props.select ? props.select.defaultValue : ''))
  const enabled = (c: ConfirmCheck) => !c.dependsOn || !!values[c.dependsOn]
  const rootRef = React.useRef(null)
  const cancelRef = React.useRef(null)
  const busyRef = React.useRef(props.busy)
  busyRef.current = props.busy
  const idRef = React.useRef('')
  if (!idRef.current) idRef.current = 'dshwd-confirm-' + (++dialogSeq)
  // One shared trap: initial focus on Cancel (the safe choice), Tab stays here,
  // Escape closes unless a write is in flight, and focus returns to the opener.
  useDialogFocus({ rootRef, initialRef: cancelRef, busyRef, onClose: props.onCancel })
  const label = props.labelFor ? props.labelFor(values) : props.label
  const toggle = (c: ConfirmCheck) =>
    setValues((prev: Record<string, boolean>) => Object.assign({}, prev, { [c.key]: !prev[c.key] }))

  return h('div', {
    className: 'dshwd-modal-backdrop',
    onMouseDown: (e: MouseEvent) => {
      if (e.target === e.currentTarget && !props.busy) props.onCancel()
    },
  },
  h('div', {
    ref: rootRef,
    className: 'dshwd-modal dshwd-modal-sm',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': idRef.current,
    tabIndex: -1,
  },
    h('div', { className: 'dshwd-modal-head' },
      h('div', { className: 'dshwd-modal-title', id: idRef.current }, props.title),
      h('button', {
        className: 'dshwd-btn dshwd-btn-ghost',
        title: t.close,
        'aria-label': t.close,
        onClick: props.onCancel,
        disabled: props.busy,
      }, '×')),
    h('div', { className: 'dshwd-modal-body' },
      h('div', { className: 'dshwd-prose', style: { fontSize: '12.5px' } }, props.body),
      props.pre
        ? h('pre', { className: 'dshwd-diff-pre', style: { maxHeight: '38vh', overflow: 'auto', margin: 0 } }, props.pre)
        : null,
      // Conclusion first (title + body), then what merges, then what could go
      // wrong; the buttons below are the last step.
      Array.isArray(props.sections) && props.sections.length
        ? h('div', { className: 'dshwd-confirm-details' }, props.sections.map((section) => h('div', { key: section.key, className: 'dshwd-confirm-section' },
          h('div', { className: 'dshwd-confirm-section-label' }, section.label),
          section.rows.map((d, i) => h('div', { key: i, className: 'dshwd-kv' },
            h('span', { className: 'dshwd-kv-k' }, d.label),
            h('span', { className: 'dshwd-kv-v' + (d.mono ? ' dshwd-mono' : ''), title: d.value }, d.value))))))
        : Array.isArray(props.details) && props.details.length
          ? h('div', { className: 'dshwd-confirm-details' }, props.details.map((d, i) => h('div', { key: i, className: 'dshwd-kv' },
            h('span', { className: 'dshwd-kv-k' }, d.label),
            h('span', { className: 'dshwd-kv-v' + (d.mono ? ' dshwd-mono' : ''), title: d.value }, d.value))))
          : null,
      props.select
        ? h('label', { className: 'dshwd-kv', style: { marginTop: '8px', alignItems: 'center' } },
          h('span', { className: 'dshwd-kv-k' }, props.select.label),
          h('select', {
            className: 'dshwd-select',
            value: selected,
            disabled: props.busy,
            onChange: (e: any) => setSelected(e.target.value),
          }, props.select.options.map((opt) => h('option', { key: opt.value, value: opt.value }, opt.label))))
        : null,
      checks.length
        ? h('div', { className: 'dshwd-check-list' }, checks.map((c) => {
          const allowed = enabled(c) && !c.disabled
          return h('label', { key: c.key, className: 'dshwd-check-row', style: allowed ? undefined : { opacity: 0.55 } },
            h('input', {
              type: 'checkbox',
              checked: !!(values[c.key] && allowed),
              disabled: !allowed || props.busy,
              onChange: () => toggle(c),
            }),
            h('span', null,
              h('span', { className: 'dshwd-check-label' }, c.label),
              c.hint ? h('span', { className: 'dshwd-check-hint' }, c.hint) : null))
        }))
        : null,
      props.error ? h('div', { className: 'dshwd-alert', role: 'alert' }, props.error) : null),
    h('div', { className: 'dshwd-modal-foot' },
      h('span', { className: 'dshwd-modal-foot-meta' }),
      h('div', { className: 'dshwd-modal-foot-actions' },
        h('button', { ref: cancelRef, className: 'dshwd-btn', disabled: props.busy, onClick: props.onCancel }, t.cancel),
        h('button', {
          className: 'dshwd-btn ' + (props.danger ? 'dshwd-btn-danger' : 'dshwd-btn-cta'),
          disabled: props.busy,
          onClick: () => props.onConfirm(values, selected),
        }, props.busy ? t.working : label)))))
}

export interface StashDiffModalProps {
  t: Record<string, any>
  stashView: StashViewState
  onClose: () => void
}

export function StashDiffModal(props: StashDiffModalProps) {
  const { t, stashView, onClose } = props
  const rootRef = React.useRef(null)
  const closeRef = React.useRef(null)
  const idRef = React.useRef('')
  if (!idRef.current) idRef.current = 'dshwd-stash-' + (++dialogSeq)
  useDialogFocus({ rootRef, initialRef: closeRef, onClose })
  return h('div', {
    className: 'dshwd-modal-backdrop',
    onMouseDown: (e: MouseEvent) => {
      if (e.target === e.currentTarget) onClose()
    },
  },
  h('div', {
    ref: rootRef,
    className: 'dshwd-modal',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': idRef.current,
    tabIndex: -1,
  },
    h('div', { className: 'dshwd-modal-head' },
      h('div', { className: 'dshwd-modal-title-group' },
        h('div', { className: 'dshwd-modal-title', id: idRef.current }, t.stashViewTitle),
        h('span', { className: 'dshwd-modal-badge dshwd-mono' }, String(stashView.sha || '').slice(0, 8) || 'stash')),
      h('button', {
        ref: closeRef,
        className: 'dshwd-btn dshwd-btn-ghost',
        title: t.close,
        'aria-label': t.close,
        onClick: onClose,
      }, '×')),
    h('div', { className: 'dshwd-modal-body' },
      stashView.loading
        ? h('div', { className: 'dshwd-hint' }, t.loading)
        : stashView.error
          ? h('div', { className: 'dshwd-alert' }, stashView.error)
          : h('pre', { className: 'dshwd-diff-pre', style: { maxHeight: '60vh', overflow: 'auto', margin: 0 } }, stashView.patch || t.boardNoDiff)),
    h('div', { className: 'dshwd-modal-foot' },
      h('span', { className: 'dshwd-modal-foot-meta' }),
      h('div', { className: 'dshwd-modal-foot-actions' },
        h('button', { className: 'dshwd-btn', onClick: onClose }, t.close)))))
}
