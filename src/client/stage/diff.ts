import { h } from '../ui'
import { diffLineKind } from '../model'
import type { StageProps } from './types'

export function Diff(props: StageProps) {
  const { t } = props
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
  const sourceHint = mergedSource ? h('div', { className: 'dshwd-hint' }, t.boardDiffMergedHint) : null
  if (!props.diff.files || !props.diff.files.length) {
    return h(
      'div',
      { className: 'dshwd-empty' },
      h('div', { className: 'dshwd-empty-title' }, t.boardNoDiff),
      h('div', { className: 'dshwd-hint' }, mergedSource ? t.boardDiffMergedHint : t.boardNoDiffHint),
    )
  }
  return h(
    'div',
    { className: 'dshwd-measure', style: { maxWidth: '960px' } },
    sourceHint,
    props.diff.files.map((file, i) =>
      h(
        'div',
        { className: 'dshwd-diff-box', key: file.path + i },
        h(
          'div',
          { className: 'dshwd-diff-head' },
          h('span', { className: 'dshwd-mono' }, file.path),
          h('span', { className: 'dshwd-mono' }, `+${file.additions} -${file.deletions}`),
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
  )
}
