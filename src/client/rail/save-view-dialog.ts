import { React, h } from '../ui'
import { useDialogFocus } from '../dialog-focus'

export interface SaveViewDialogProps {
  t: Record<string, any>
  onSave: (name: string) => { ok: true } | { ok: false; error: string }
  onClose: () => void
}

/** Lightweight dialog for naming and saving the current rail filter view. */
export function SaveViewDialog(props: SaveViewDialogProps) {
  const { t } = props
  const [name, setName] = React.useState('')
  const [error, setError] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const rootRef = React.useRef(null as any)
  const inputRef = React.useRef(null as any)
  const busyRef = React.useRef(false)
  busyRef.current = busy

  useDialogFocus({ rootRef, initialRef: inputRef, busyRef, onClose: props.onClose })
  const inputId = 'dshwd-view-name'
  const errorId = 'dshwd-view-name-error'

  const submit = () => {
    if (busy) return
    setBusy(true)
    setError('')
    let result: { ok: true } | { ok: false; error: string }
    try {
      result = props.onSave(name)
    } finally {
      setBusy(false)
    }
    if (result.ok) props.onClose()
    else setError(result.error)
  }

  return h(
    'div',
    {
      className: 'dshwd-modal-backdrop',
      onMouseDown: (e: any) => {
        if (e.target === e.currentTarget && !busy) props.onClose()
      },
    },
    h(
      'div',
      {
        ref: rootRef,
        className: 'dshwd-modal dshwd-modal-sm',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': inputId + '-title',
        tabIndex: -1,
      },
      h(
        'div',
        { className: 'dshwd-modal-head' },
        h('div', { className: 'dshwd-modal-title', id: inputId + '-title' }, t.savedViewDialogTitle),
        h(
          'button',
          {
            type: 'button',
            className: 'dshwd-btn dshwd-btn-ghost',
            title: t.close,
            'aria-label': t.close,
            disabled: busy,
            onClick: props.onClose,
          },
          '×',
        ),
      ),
      h(
        'div',
        { className: 'dshwd-modal-body' },
        h(
          'label',
          { className: 'dshwd-field' },
          h('span', { className: 'dshwd-label' }, h('span', { className: 'dshwd-label-text' }, t.savedViewNameLabel)),
          h('input', {
            ref: inputRef,
            id: inputId,
            className: 'dshwd-input' + (error ? ' dshwd-invalid' : ''),
            value: name,
            placeholder: t.savedViewNamePlaceholder,
            'aria-invalid': error ? 'true' : 'false',
            'aria-describedby': error ? errorId : undefined,
            onInput: (e: any) => setName(e.target.value),
            onKeyDown: (e: any) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                submit()
              }
            },
          }),
        ),
        h('div', { className: 'dshwd-hint' }, t.savedViewDialogHint),
        error ? h('div', { className: 'dshwd-alert', role: 'alert', id: errorId }, error) : null,
      ),
      h(
        'div',
        { className: 'dshwd-modal-foot' },
        h('span', { className: 'dshwd-modal-foot-meta' }),
        h(
          'div',
          { className: 'dshwd-modal-foot-actions' },
          h('button', { type: 'button', className: 'dshwd-btn', disabled: busy, onClick: props.onClose }, t.cancel),
          h(
            'button',
            { type: 'button', className: 'dshwd-btn dshwd-btn-cta', disabled: busy, onClick: submit },
            busy ? t.savedViewSaving : t.savedViewSaveAction,
          ),
        ),
      ),
    ),
  )
}
