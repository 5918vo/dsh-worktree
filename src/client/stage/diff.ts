import { React, h } from '../ui'
import { diffLineKind } from '../model'
import type { StageProps } from './types'

export function Diff(props: StageProps) {
  const { t } = props
  const [activeFile, setActiveFile] = React.useState('')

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
      visibleFiles.map((file, i) =>
        h(
          'div',
          { className: 'dshwd-diff-box', key: file.path + i },
          h(
            'div',
            { className: 'dshwd-diff-head' },
            h('span', { className: 'dshwd-mono' }, file.path),
            h(
              'span',
              { className: 'dshwd-mono' },
              h('span', { className: 'dshwd-text-ok' }, `+${file.additions}`),
              ' ',
              h('span', { className: 'dshwd-text-err' }, `-${file.deletions}`),
            ),
          ),
          h(
            'pre',
            { style: { margin: 0 } },
            String(file.patch || '')
              .split('\n')
              .map((line, j) =>
                h('div', { key: j, className: 'dshwd-diff-line dshwd-' + diffLineKind(line) }, line || ' '),
              ),
          ),
        ),
      ),
      props.diff.truncated ? h('div', { className: 'dshwd-hint' }, props.diff.reason || t.boardDiffTruncated) : null,
    ),
  )
}
