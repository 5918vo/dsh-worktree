import { React, h } from '../ui'
import { diffLineKind } from '../model'
import type { StageProps } from './types'

export function Diff(props: StageProps) {
  const { t } = props
  const [activeFile, setActiveFile] = React.useState('')
  const [replyFile, setReplyFile] = React.useState('')
  const [replyText, setReplyText] = React.useState('')
  const [replySending, setReplySending] = React.useState(false)
  const canFeedback = !!(props.onSendPrompt && props.sessionId && !props.pendingKind)
  const submitFeedback = async (path: string) => {
    const note = replyText.trim()
    if (!note || !props.onSendPrompt || replySending) return
    setReplySending(true)
    try {
      await props.onSendPrompt(String(t.diffFeedbackTemplate).replace('{path}', path).replace('{note}', note))
      setReplyText('')
      setReplyFile('')
    } catch {
      /* toast handled by board */
    } finally {
      setReplySending(false)
    }
  }

  if (props.diffError) {
    return h(
      'div',
      { className: 'dshwd-alert' },
      props.diffError,
      h('button', { className: 'dshwd-btn', onClick: props.onRetryDiff }, t.retry),
    )
  }
  if (props.diffLoading && !props.diff) return h('div', { className: 'dshwd-hint' }, t.loading)
  if (!props.diff) {
    return h('div', { className: 'dshwd-empty' }, h('div', { className: 'dshwd-empty-title' }, t.boardNoDiff))
  }
  const mergedSource = props.diff.source === 'merge-commit'
  const sourceHint = mergedSource ? h('div', { className: 'dshwd-hint', style: { marginBottom: '10px' } }, t.boardDiffMergedHint) : null
  if (!props.diff.files || !props.diff.files.length) {
    return h(
      'div',
      { className: 'dshwd-empty' },
      h('div', { className: 'dshwd-empty-title' }, t.boardNoDiff),
      h('div', { className: 'dshwd-hint' }, mergedSource ? t.boardDiffMergedHint : t.boardNoDiffHint),
    )
  }

  const files = props.diff.files
  const visibleFiles = activeFile ? files.filter((f) => f.path === activeFile) : files

  return h(
    'div',
    { className: 'dshwd-diff-layout' },
    h(
      'aside',
      { className: 'dshwd-diff-nav' },
      h(
        'button',
        {
          type: 'button',
          className: 'dshwd-diff-nav-item' + (!activeFile ? ' dshwd-on' : ''),
          onClick: () => setActiveFile(''),
        },
        h('span', { className: 'dshwd-diff-nav-path' }, t.all),
        h('span', { className: 'dshwd-mono dshwd-diff-nav-stat' }, String(files.length)),
      ),
      files.map((file, i) =>
        h(
          'button',
          {
            key: file.path + i,
            type: 'button',
            className: 'dshwd-diff-nav-item' + (activeFile === file.path ? ' dshwd-on' : ''),
            title: file.path,
            onClick: () => setActiveFile(activeFile === file.path ? '' : file.path),
          },
          h('span', { className: 'dshwd-diff-nav-path dshwd-mono' }, file.path.split('/').pop() || file.path),
          h(
            'span',
            { className: 'dshwd-mono dshwd-diff-nav-stat' },
            h('span', { className: 'dshwd-text-ok' }, `+${file.additions}`),
            ' ',
            h('span', { className: 'dshwd-text-err' }, `-${file.deletions}`),
          ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'dshwd-diff-main' },
      sourceHint,
      visibleFiles.map((file, i) => {
        const open = replyFile === file.path
        return h(
          'div',
          { className: 'dshwd-diff-box', key: file.path + i },
          h(
            'div',
            { className: 'dshwd-diff-head' },
            h('span', { className: 'dshwd-mono' }, file.path),
            h(
              'span',
              { style: { display: 'inline-flex', alignItems: 'center', gap: '8px' } },
              h(
                'span',
                { className: 'dshwd-mono' },
                h('span', { className: 'dshwd-text-ok' }, `+${file.additions}`),
                ' ',
                h('span', { className: 'dshwd-text-err' }, `-${file.deletions}`),
              ),
              canFeedback && !open
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'dshwd-btn dshwd-btn-mini',
                      onClick: () => {
                        setReplyFile(file.path)
                        setReplyText('')
                      },
                    },
                    t.diffFeedbackBtn,
                  )
                : null,
            ),
          ),
          open
            ? h(
                'div',
                { style: { padding: '8px 10px', borderBottom: '1px solid var(--line)', background: 'var(--bg-elevated)' } },
                h('textarea', {
                  className: 'dshwd-textarea',
                  rows: 2,
                  value: replyText,
                  disabled: replySending,
                  placeholder: String(t.diffFeedbackPlaceholder).replace('{path}', file.path),
                  onChange: (e: any) => setReplyText(e.target.value),
                  onKeyDown: (e: any) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault()
                      void submitFeedback(file.path)
                    }
                  },
                }),
                h(
                  'div',
                  { style: { display: 'flex', justifyContent: 'flex-end', gap: '6px', marginTop: '6px' } },
                  h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini', disabled: replySending, onClick: () => setReplyFile('') }, t.cancel),
                  h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-outline dshwd-btn-mini', disabled: replySending || !replyText.trim(), onClick: () => void submitFeedback(file.path) }, t.diffFeedbackSend),
                ),
              )
            : null,
          h(
            'pre',
            { style: { margin: 0 } },
            String(file.patch || '')
              .split('\n')
              .map((line, j) =>
                h('div', { key: j, className: 'dshwd-diff-line dshwd-' + diffLineKind(line) }, line || ' '),
              ),
          ),
        )
      }),
      props.diff.truncated ? h('div', { className: 'dshwd-hint' }, props.diff.reason || t.boardDiffTruncated) : null,
    ),
  )
}
