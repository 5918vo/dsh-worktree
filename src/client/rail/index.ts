import { React, h } from '../ui'
import { Icon } from '../primitives'
import { railStatsText } from '../model'
import { AttentionFilter } from '../attention-filter'
import { AttentionSummaryBar } from '../attention-summary'
import { environmentWarnings } from '../environment'
import { SaveViewDialog } from './save-view-dialog'
import { renderTaskRow } from './task-row'
import type { RailEmptyKind, RailProps } from './types'

export type { RailEmptyKind, RailProps }

export function Rail(props: RailProps) {
  const { t } = props
  const totalTasks = props.views.reduce((n, view) => n + view.tasks.length, 0)
  const totalRepos = props.views.length
  const [moreOpen, setMoreOpen] = React.useState('')
  const moreBtnRef = React.useRef(null as any)
  const [viewOpen, setViewOpen] = React.useState(false)
  const activeViewId = props.activeViewId || ''
  const savedViews = props.savedViews || []

  React.useEffect(() => {
    if (!moreOpen) return undefined
    const onPointer = (e: any) => {
      const root: any = moreBtnRef.current
      const wrap = root && root.closest ? root.closest('.dshwd-item') : null
      if (wrap && !wrap.contains(e.target)) setMoreOpen('')
    }
    document.addEventListener('pointerdown', onPointer, true)
    return () => document.removeEventListener('pointerdown', onPointer, true)
  }, [moreOpen])

  return h(
    React.Fragment,
    null,
    h(
      'aside',
      {
        className: 'dshwd-rail',
        'aria-label': t.boardRailLabel,
        ...(props.narrow ? { role: 'dialog', 'aria-modal': 'true' } : null),
      },
      props.narrow && props.onClose
        ? h(
            'div',
            { className: 'dshwd-drawer-head' },
            h('span', { className: 'dshwd-drawer-title' }, t.boardRailLabel),
            h(
              'button',
              {
                className: 'dshwd-btn dshwd-btn-ghost dshwd-drawer-close',
                title: t.close,
                'aria-label': t.close,
                onClick: props.onClose,
              },
              '×',
            ),
          )
        : null,
      h(
        'div',
        { className: 'dshwd-rail-top' },
        h('div', { className: 'dshwd-logo' }, h('span', { className: 'dshwd-logo-mark' }, 'W'), h('span', null, 'Worktree')),
        h(
          'div',
          { style: { display: 'flex', gap: '4px', alignItems: 'center' } },
          h(
            'button',
            {
              className: 'dshwd-btn dshwd-btn-ghost',
              style: { height: '25px', padding: '0 7px', fontSize: '11.5px' },
              title: t.addProject,
              'aria-label': t.addProject,
              onClick: props.onAddProject,
            },
            '⊞',
          ),
          h(
            'button',
            {
              className: 'dshwd-btn dshwd-btn-cta',
              style: { height: '25px', padding: '0 9px', fontSize: '11.5px' },
              title: String(t.boardPublishShortcut),
              onClick: props.onPublish,
            },
            '+ ',
            t.publish,
          ),
        ),
      ),

      h(
        'div',
        { className: 'dshwd-rail-controls' },
        environmentWarnings(props.environment).map((kind) =>
          h(
            'div',
            { key: kind, className: 'dshwd-notice dshwd-alert dshwd-alert-warn', role: 'status' },
            h(
              'div',
              { className: 'dshwd-notice-text' },
              h('div', { className: 'dshwd-notice-title' }, kind === 'git' ? props.t.gitTooOldTitle : props.t.longPathsTitle),
              h('div', { className: 'dshwd-hint' }, kind === 'git' ? props.t.gitTooOldHint : props.t.longPathsHint),
            ),
          ),
        ),
        h(
          'div',
          { className: 'dshwd-search-wrap' },
          h('input', {
            ref: props.searchRef,
            className: 'dshwd-search',
            value: props.query,
            placeholder: t.boardSearch,
            'aria-label': t.boardSearch,
            'aria-description': t.searchSyntaxHint,
            title: t.searchSyntaxHint,
            onInput: (e: any) => props.onQuery(e.target.value),
          }),
          h('span', { className: 'dshwd-search-kbd dshwd-mono' }, '/'),
        ),
        props.query ? null : h('div', { className: 'dshwd-search-hint' }, t.searchSyntaxHint),
        h(
          'div',
          { className: 'dshwd-view-row' },
          h(
            'div',
            { className: 'dshwd-view-pick' },
            h(
              'select',
              {
                className: 'dshwd-view-select',
                value: activeViewId,
                'aria-label': t.savedViewSelect,
                title: t.savedViewSelect,
                onChange: (e: any) => {
                  const view = savedViews.find((item) => item.id === e.target.value)
                  if (view && props.onApplyView) props.onApplyView(view)
                },
              },
              h('option', { value: '' }, t.savedViewCustom),
              savedViews.map((view) => h('option', { key: view.id, value: view.id }, view.name)),
            ),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-ghost dshwd-view-btn',
              title: t.savedViewSave,
              'aria-label': t.savedViewSave,
              onClick: () => setViewOpen(true),
            },
            t.savedViewSave,
          ),
          activeViewId
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'dshwd-btn dshwd-btn-ghost dshwd-view-delete',
                  title: t.savedViewDelete,
                  'aria-label': t.savedViewDelete,
                  onClick: () => {
                    if (props.onDeleteView) props.onDeleteView(activeViewId)
                  },
                },
                h(Icon, { name: 'trash' }),
              )
            : null,
        ),
        props.tags && props.tags.length
          ? h(
              'div',
              { className: 'dshwd-tag-filter-wrap' },
              h(
                'select',
                {
                  className: 'dshwd-tag-filter',
                  value: props.tagFilter || '',
                  'aria-label': t.taskTagFilter,
                  title: t.taskTagFilter,
                  onChange: (e: any) => {
                    if (props.onTagFilter) props.onTagFilter(e.target.value)
                  },
                },
                h('option', { value: '' }, t.taskTagAll),
                props.tags.map((tag) => h('option', { key: tag, value: tag }, '#' + tag)),
              ),
            )
          : null,
        h(
          'div',
          { className: 'dshwd-rail-tools' },
          h(AttentionFilter, { t, value: props.filter, counts: props.counts, onChange: props.onFilter }),
          props.archivedCount > 0 || props.showArchived
            ? h(
                'button',
                {
                  className: 'dshwd-btn dshwd-btn-ghost dshwd-archive-toggle',
                  'aria-pressed': props.showArchived,
                  title: String(t.archiveToggleTitle).replace('{n}', String(props.archivedCount)),
                  onClick: props.onToggleArchived,
                },
                props.showArchived ? t.hideArchived : t.showArchived,
                h('span', { className: 'dshwd-mono', style: { marginLeft: '5px', color: 'var(--text-3)' } }, String(props.archivedCount)),
              )
            : null,
        ),
      ),

      h(AttentionSummaryBar, {
        t,
        counts: props.counts || {},
        total: props.attentionTotal,
        stale: props.attentionStale,
        lastOkAt: props.lastOkAt,
        onView: props.onFilter,
      }),

      h(
        'div',
        { className: 'dshwd-rail-list' },
        props.emptyKind === 'no-projects'
          ? h(
              'div',
              { className: 'dshwd-empty', style: { minHeight: '160px' } },
              h('div', { className: 'dshwd-empty-title' }, t.noProjects),
              h('div', { className: 'dshwd-hint' }, t.noProjectsHint),
              props.projectCount === 0
                ? h('button', { className: 'dshwd-btn dshwd-btn-cta', onClick: props.onAddProject }, t.addProject)
                : null,
            )
          : props.emptyKind === 'search'
            ? h(
                'div',
                { className: 'dshwd-empty', style: { minHeight: '160px' } },
                h('div', { className: 'dshwd-empty-title' }, t.boardNoMatches),
                h('div', { className: 'dshwd-hint' }, t.boardClearSearch),
                h('button', { className: 'dshwd-btn dshwd-btn-ghost', onClick: () => props.onQuery('') }, t.boardClearSearch),
              )
            : props.emptyKind === 'tag'
              ? h(
                  'div',
                  { className: 'dshwd-empty', style: { minHeight: '160px' } },
                  h('div', { className: 'dshwd-empty-title' }, t.taskTagNoMatch),
                  h('div', { className: 'dshwd-hint' }, t.taskTagNoMatchHint),
                  h(
                    'button',
                    { className: 'dshwd-btn dshwd-btn-ghost', onClick: () => props.onTagFilter && props.onTagFilter('') },
                    t.taskTagAll,
                  ),
                )
              : props.emptyKind === 'filter'
                ? h(
                    'div',
                    { className: 'dshwd-empty', style: { minHeight: '160px' } },
                    h('div', { className: 'dshwd-empty-title' }, t.attentionEmptyTitle),
                    h('div', { className: 'dshwd-hint' }, t.attentionEmptyHint),
                    h('button', { className: 'dshwd-btn dshwd-btn-ghost', onClick: () => props.onFilter('all') }, t.attentionAll),
                  )
                : props.views.map((view) =>
                    h(
                      'div',
                      { key: view.project.id },
                      h(
                        'button',
                        {
                          className: 'dshwd-group-head',
                          title: t.boardOpenProject,
                          onClick: () => props.onSelectProject(view.project.id),
                        },
                        h('span', null, view.project.name),
                        h('span', { className: 'dshwd-mono' }, String(view.tasks.length)),
                      ),
                      view.tasks.length
                        ? view.tasks.map((tv) => renderTaskRow(t, tv, view, props, moreOpen, setMoreOpen, moreBtnRef))
                        : h('div', { className: 'dshwd-hint', style: { padding: '0 8px 8px 24px', fontSize: '11px' } }, t.noTasks),
                    ),
                  ),
      ),

      h(
        'div',
        { className: 'dshwd-rail-foot' },
        h(
          'span',
          { className: 'dshwd-mono', style: { fontSize: '11px', color: 'var(--text-3)' } },
          props.loaded === false ? '—' : railStatsText(t, totalRepos, totalTasks),
        ),
        h(
          'button',
          {
            className: 'dshwd-btn dshwd-btn-ghost',
            style: { height: '24px', fontSize: '11px' },
            title: (props.theme === 'dark' ? t.boardThemeLight : t.boardThemeDark) + ' · ' + t.boardThemeScope,
            'aria-label': (props.theme === 'dark' ? t.boardThemeLight : t.boardThemeDark) + ' · ' + t.boardThemeScope,
            onClick: props.onToggleTheme,
          },
          props.theme === 'dark' ? t.boardThemeLight : t.boardThemeDark,
        ),
      ),
    ),
    viewOpen
      ? h(SaveViewDialog, {
          t,
          onSave: (name: string) =>
            props.onSaveView ? props.onSaveView(name) : { ok: false, error: String(t.savedViewSaveFailed) },
          onClose: () => setViewOpen(false),
        })
      : null,
  )
}
