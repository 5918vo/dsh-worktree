import { React, h } from '../ui'
import { NOTES_MAX_LENGTH, dueInputValue, dueStateOf, parseDueAt, parseEstimate, parseTagText, TASK_ESTIMATES, validateTags } from '../../task-meta'
import { DEPENDENCY_LIMIT } from '../../task-deps'
import { fill } from '../markdown'
import { TaskWorkRow } from './work-row'
import { depFailureText, dependencyRowItems, dependencyWaitingHint, type StageProps } from './types'

/**
 * Read-only task info. Deliberately hook-free so shallow-render tests can walk it;
 * the editable variant is only created when a save callback exists.
 */
export function TaskMetaSection(props: StageProps) {
  if (props.onSaveMeta) return h(TaskMetaEditor, props)
  const { t } = props
  const task = props.taskView.task
  const tags: string[] = Array.isArray(task.tags) ? task.tags : []
  const priority = task.priority === 'high' || task.priority === 'low' ? task.priority : 'normal'
  const deps = dependencyRowItems(props)
  const waiting = dependencyWaitingHint(t, deps)
  const hasMissing = deps.some((item) => item.missing)
  const allDone = deps.length > 0 && !hasMissing && !waiting
  const dueValue = dueInputValue(task.dueAt)
  const dueState = dueStateOf(task.dueAt)
  const estimate = parseEstimate(task.estimate)
  const estimatePoints = estimate.ok ? estimate.value : null

  return h(
    'section',
    { className: 'dshwd-block dshwd-task-meta' },
    h('div', { className: 'dshwd-block-label' }, t.taskInfo),
    h(
      'div',
      { className: 'dshwd-meta-grid' },
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskTags),
        h(
          'div',
          { className: 'dshwd-meta-chips' },
          tags.length
            ? tags.map((tag) => h('span', { key: tag, className: 'dshwd-chip dshwd-chip-sm dshwd-tag' }, '#' + tag))
            : h('span', { className: 'dshwd-hint' }, t.taskTagsEmpty),
        ),
      ),
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskPriority),
        h(
          'div',
          { className: 'dshwd-meta-value' },
          h('span', { className: 'dshwd-chip dshwd-chip-sm' }, priority === 'high' ? t.priorityHigh : priority === 'low' ? t.priorityLow : t.priorityNormal),
        ),
      ),
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskEstimate),
        h(
          'div',
          { className: 'dshwd-meta-value' },
          estimatePoints != null
            ? h('span', { className: 'dshwd-chip' }, fill(t.taskEstimatePoints, { n: estimatePoints }))
            : h('span', { className: 'dshwd-hint' }, t.taskEstimateEmpty),
        ),
      ),
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskDue),
        h(
          'div',
          { className: 'dshwd-meta-value' },
          dueValue
            ? h(
                'span',
                { className: 'dshwd-meta-due' },
                h('span', { className: 'dshwd-mono' }, dueValue),
                dueState && dueState.kind !== 'later'
                  ? h(
                      'span',
                      {
                        className: 'dshwd-chip' + (dueState.kind === 'overdue' ? ' dshwd-err' : ' dshwd-warn'),
                        title: t.taskDueHint,
                      },
                      dueState.kind === 'overdue'
                        ? String(t.taskDueOverdue).replace('{n}', String(dueState.days))
                        : dueState.kind === 'today'
                          ? t.taskDueToday
                          : String(t.taskDueSoon).replace('{n}', String(dueState.days)),
                    )
                  : null,
              )
            : h('span', { className: 'dshwd-hint' }, t.taskDueEmpty),
        ),
      ),
      h(TaskWorkRow, { t, task, busy: !!props.metaBusy, onTimer: props.onTimer }),
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskNotes),
        h('div', { className: 'dshwd-prose dshwd-notes' }, task.notes || t.taskNotesEmpty),
      ),
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskDeps),
        h(
          'div',
          { className: 'dshwd-meta-value' },
          deps.length
            ? h(
                'div',
                { className: 'dshwd-meta-chips' },
                deps.map((item) =>
                  h(
                    'span',
                    {
                      key: item.id,
                      className: 'dshwd-chip dshwd-chip-sm dshwd-tag' + (item.done ? ' dshwd-weak' : ''),
                      title: item.missing ? t.taskDepsMissing : item.done ? t.taskDepsDone : t.taskDepsOpen,
                    },
                    (item.done ? '✓ ' : '') + item.title + (item.missing ? ' · ' + t.taskDepsMissing : ''),
                  ),
                ),
              )
            : h('span', { className: 'dshwd-hint' }, t.taskDepsEmpty),
          waiting
            ? h('div', { className: 'dshwd-hint' }, waiting)
            : allDone
              ? h('div', { className: 'dshwd-hint' }, t.taskDepsAllDone)
              : null,
        ),
      ),
    ),
  )
}

/**
 * Editable task metadata: tags, priority, estimate, deadline, work timer, notes, and dependencies.
 */
function TaskMetaEditor(props: StageProps) {
  const { t } = props
  const task = props.taskView.task
  const save = props.onSaveMeta
  const busy = !!props.metaBusy
  const tags: string[] = Array.isArray(task.tags) ? task.tags : []
  const priority = task.priority === 'high' || task.priority === 'low' ? task.priority : 'normal'
  const [priorityDraft, setPriorityDraft] = React.useState(priority)
  const estimate = parseEstimate(task.estimate)
  const estimatePoints = estimate.ok ? estimate.value : null
  const [estimateDraft, setEstimateDraft] = React.useState(estimatePoints == null ? '' : String(estimatePoints))
  const [dueDraft, setDueDraft] = React.useState(dueInputValue(task.dueAt))
  const [dueError, setDueError] = React.useState('')
  const [editingTags, setEditingTags] = React.useState(false)
  const [tagText, setTagText] = React.useState('')
  const [tagError, setTagError] = React.useState('')
  const [notes, setNotes] = React.useState(task.notes || '')
  const [notesOpen, setNotesOpen] = React.useState(false)
  const [notesError, setNotesError] = React.useState('')
  const [depError, setDepError] = React.useState('')
  const [depSaving, setDepSaving] = React.useState(false)
  const depItems = dependencyRowItems(props)
  const depIds: string[] = Array.isArray(task.dependsOn) ? task.dependsOn : []
  const depOptions = Array.isArray(props.dependencyOptions)
    ? props.dependencyOptions.filter((option) => depIds.indexOf(option.id) < 0)
    : []
  const depWaiting = dependencyWaitingHint(t, depItems)
  const editingRef = React.useRef(false)
  editingRef.current = notesOpen

  React.useEffect(() => {
    if (!editingRef.current) setNotes(task.notes || '')
  }, [task.id, task.notes])
  React.useEffect(() => {
    setEditingTags(false)
    setTagError('')
    setNotesError('')
    setDepError('')
  }, [task.id])
  React.useEffect(() => {
    setPriorityDraft(priority)
  }, [task.id, task.priority])
  React.useEffect(() => {
    setEstimateDraft(estimatePoints == null ? '' : String(estimatePoints))
  }, [task.id, task.estimate])
  React.useEffect(() => {
    setDueDraft(dueInputValue(task.dueAt))
    setDueError('')
  }, [task.id, task.dueAt])

  const startEditTags = () => {
    setTagText(tags.join(', '))
    setTagError('')
    setEditingTags(true)
  }
  const saveTags = async () => {
    if (!save) return
    const list = parseTagText(tagText)
    const check = validateTags(list)
    if (!check.ok) {
      setTagError(check.error === 'too-many' ? t.taskTagsTooMany : t.taskTagsTooLong)
      return
    }
    try {
      await save({ tags: list })
    } catch {
      return
    }
    setEditingTags(false)
  }
  const saveNotes = async () => {
    if (!save) return
    const text = notes.trim()
    if (text.length > NOTES_MAX_LENGTH) {
      setNotesError(String(t.taskNotesTooLong).replace('{n}', String(NOTES_MAX_LENGTH)))
      return
    }
    try {
      await save({ notes: text })
    } catch {
      return
    }
    setNotesOpen(false)
    setNotes('')
  }
  const saveDeps = async (next: string[]) => {
    if (!save || depSaving) return
    setDepError('')
    setDepSaving(true)
    try {
      await save({ dependsOn: next })
    } catch (error) {
      setDepError(depFailureText(t, error))
    } finally {
      setDepSaving(false)
    }
  }
  const saveDue = (raw: string) => {
    if (!save) return
    const previous = dueDraft
    setDueDraft(raw)
    setDueError('')
    const parsed = parseDueAt(raw)
    if (!parsed.ok) {
      setDueError(t.taskDueInvalid)
      return
    }
    void save({ dueAt: parsed.value }).catch(() => setDueDraft(previous))
  }

  return h(
    'section',
    { className: 'dshwd-block dshwd-task-meta' },
    h('div', { className: 'dshwd-block-label' }, t.taskInfo),
    h(
      'div',
      { className: 'dshwd-meta-grid' },
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskTags),
        h(
          'div',
          { className: 'dshwd-meta-value' },
          editingTags
            ? h(
                'div',
                { className: 'dshwd-meta-editor' },
                h('input', {
                  className: 'dshwd-input' + (tagError ? ' dshwd-invalid' : ''),
                  value: tagText,
                  disabled: busy,
                  placeholder: t.taskTagsPlaceholder,
                  'aria-label': t.taskTags,
                  'aria-invalid': tagError ? 'true' : 'false',
                  onChange: (e: any) => {
                    setTagText(e.target.value)
                    setTagError('')
                  },
                  onKeyDown: (e: any) => {
                    if (e.key === 'Enter' && !e.shiftKey && !(e.nativeEvent && e.nativeEvent.isComposing)) {
                      e.preventDefault()
                      void saveTags()
                    }
                    if (e.key === 'Escape') setEditingTags(false)
                  },
                }),
                h(
                  'div',
                  { className: 'dshwd-meta-editor-actions' },
                  h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-mini', disabled: busy, onClick: () => void saveTags() }, t.save),
                  h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini', disabled: busy, onClick: () => setEditingTags(false) }, t.cancel),
                ),
                h('div', { className: 'dshwd-hint' }, t.taskTagsHint),
                tagError ? h('div', { className: 'dshwd-alert', role: 'alert' }, tagError) : null,
              )
            : h(
                'div',
                { className: 'dshwd-meta-chips' },
                tags.length
                  ? tags.map((tag) => h('span', { key: tag, className: 'dshwd-chip dshwd-chip-sm dshwd-tag' }, '#' + tag))
                  : h('span', { className: 'dshwd-hint' }, t.taskTagsEmpty),
                save
                  ? h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini', disabled: busy, onClick: startEditTags }, tags.length ? t.edit : t.taskTagsAdd)
                  : null,
              ),
        ),
      ),
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskPriority),
        h(
          'div',
          { className: 'dshwd-meta-value' },
          save
            ? h(
                'div',
                { className: 'dshwd-seg-group', role: 'group', 'aria-label': t.taskPriority },
                [
                  { value: 'low', label: t.priorityLow, mod: 'dshwd-on' },
                  { value: 'normal', label: t.priorityNormal, mod: 'dshwd-on' },
                  { value: 'high', label: t.priorityHigh, mod: 'dshwd-on-warn' },
                ].map((opt) =>
                  h(
                    'button',
                    {
                      key: opt.value,
                      type: 'button',
                      className: 'dshwd-seg-btn' + (priorityDraft === opt.value ? ' ' + opt.mod : ''),
                      disabled: busy,
                      'aria-pressed': priorityDraft === opt.value ? 'true' : 'false',
                      onClick: () => {
                        if (priorityDraft === opt.value) return
                        const previous = priorityDraft
                        setPriorityDraft(opt.value)
                        void save({ priority: opt.value }).catch(() => setPriorityDraft(previous))
                      },
                    },
                    opt.label,
                  ),
                ),
              )
            : h('span', { className: 'dshwd-chip dshwd-chip-sm' }, priority === 'high' ? t.priorityHigh : priority === 'low' ? t.priorityLow : t.priorityNormal),
        ),
      ),
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskEstimate),
        h(
          'div',
          { className: 'dshwd-meta-value' },
          save
            ? h(
                'div',
                { className: 'dshwd-seg-group dshwd-mono', role: 'group', 'aria-label': t.taskEstimate },
                [
                  { value: '', label: '—' },
                  ...TASK_ESTIMATES.map((points) => ({ value: String(points), label: fill(t.taskEstimatePoints, { n: points }) })),
                ].map((opt) =>
                  h(
                    'button',
                    {
                      key: opt.value || 'none',
                      type: 'button',
                      className: 'dshwd-seg-btn' + (estimateDraft === opt.value ? (opt.value ? ' dshwd-on-accent' : ' dshwd-on') : ''),
                      disabled: busy,
                      'aria-pressed': estimateDraft === opt.value ? 'true' : 'false',
                      onClick: () => {
                        if (estimateDraft === opt.value) return
                        const previous = estimateDraft
                        setEstimateDraft(opt.value)
                        void save({ estimate: opt.value === '' ? null : Number(opt.value) }).catch(() => setEstimateDraft(previous))
                      },
                    },
                    opt.label,
                  ),
                ),
              )
            : h('span', { className: 'dshwd-chip dshwd-chip-sm' }, estimatePoints != null ? fill(t.taskEstimatePoints, { n: estimatePoints }) : t.taskEstimateEmpty),
        ),
      ),
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskDue),
        h(
          'div',
          { className: 'dshwd-meta-value' },
          h(
            'div',
            { className: 'dshwd-meta-editor' },
            h('input', {
              type: 'date',
              className: 'dshwd-input' + (dueError ? ' dshwd-invalid' : ''),
              value: dueDraft,
              disabled: busy,
              'aria-label': t.taskDue,
              'aria-invalid': dueError ? 'true' : 'false',
              onChange: (e: any) => saveDue(e.target.value),
            }),
            h(
              'div',
              { className: 'dshwd-meta-editor-actions' },
              h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini', disabled: busy || !dueDraft, onClick: () => saveDue('') }, t.taskDueClear),
            ),
            h('div', { className: 'dshwd-hint' }, t.taskDueHint),
            dueError ? h('div', { className: 'dshwd-alert', role: 'alert' }, dueError) : null,
          ),
        ),
      ),
      h(TaskWorkRow, { t, task, busy, onTimer: props.onTimer }),
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskNotes),
        h(
          'div',
          { className: 'dshwd-meta-value' },
          notesOpen
            ? h(
                'div',
                { className: 'dshwd-meta-editor' },
                h('textarea', {
                  className: 'dshwd-textarea dshwd-notes-input' + (notesError ? ' dshwd-invalid' : ''),
                  value: notes,
                  rows: 4,
                  maxLength: NOTES_MAX_LENGTH,
                  disabled: busy,
                  placeholder: t.taskNotesPlaceholder,
                  'aria-label': t.taskNotes,
                  'aria-invalid': notesError ? 'true' : 'false',
                  onChange: (e: any) => {
                    setNotes(e.target.value)
                    setNotesError('')
                  },
                }),
                h(
                  'div',
                  { className: 'dshwd-notes-foot' },
                  h('span', { className: 'dshwd-hint dshwd-mono' }, `${notes.length}/${NOTES_MAX_LENGTH}`),
                  h(
                    'div',
                    { className: 'dshwd-meta-editor-actions' },
                    h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-mini', disabled: busy, onClick: () => void saveNotes() }, t.save),
                    h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini', disabled: busy, onClick: () => setNotesOpen(false) }, t.cancel),
                  ),
                ),
                notesError ? h('div', { className: 'dshwd-alert', role: 'alert' }, notesError) : null,
              )
            : h(
                'div',
                { className: 'dshwd-meta-notes' },
                h('div', { className: 'dshwd-prose dshwd-notes' }, task.notes || t.taskNotesEmpty),
                save
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
                        disabled: busy,
                        onClick: () => {
                          setNotes(task.notes || '')
                          setNotesError('')
                          setNotesOpen(true)
                        },
                      },
                      t.edit,
                    )
                  : null,
              ),
        ),
      ),
      h(
        'div',
        { className: 'dshwd-meta-row' },
        h('div', { className: 'dshwd-meta-label' }, t.taskDeps),
        h(
          'div',
          { className: 'dshwd-meta-value' },
          h(
            'div',
            { className: 'dshwd-meta-chips' },
            depItems.length
              ? depItems.map((item) =>
                  h(
                    'span',
                    {
                      key: item.id,
                      className: 'dshwd-chip dshwd-chip-sm dshwd-tag' + (item.done ? ' dshwd-weak' : ''),
                      title: item.missing ? t.taskDepsMissing : item.done ? t.taskDepsDone : t.taskDepsOpen,
                    },
                    (item.done ? '✓ ' : '') + item.title + (item.missing ? ' · ' + t.taskDepsMissing : ''),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
                        disabled: busy || depSaving,
                        title: t.taskDepsRemove,
                        'aria-label': t.taskDepsRemove + ' · ' + item.title,
                        onClick: () => void saveDeps(depIds.filter((id) => id !== item.id)),
                      },
                      '×',
                    ),
                  ),
                )
              : h('span', { className: 'dshwd-hint' }, t.taskDepsEmpty),
          ),
          h(
            'select',
            {
              className: 'dshwd-select dshwd-meta-select',
              value: '',
              disabled: busy || depSaving || depIds.length >= DEPENDENCY_LIMIT || depOptions.length === 0,
              'aria-label': t.taskDepsAdd,
              title: depIds.length >= DEPENDENCY_LIMIT ? t.taskDepsTooMany : t.taskDepsHint,
              onChange: (e: any) => {
                const chosen = String(e.target.value || '')
                if (!chosen) return
                void saveDeps([...depIds, chosen])
              },
            },
            h('option', { value: '' }, t.taskDepsAdd),
            depOptions.map((option) => h('option', { key: option.id, value: option.id }, option.title + (option.done ? ' ✓' : ''))),
          ),
          depWaiting ? h('div', { className: 'dshwd-hint' }, depWaiting) : null,
          h('div', { className: 'dshwd-hint' }, t.taskDepsHint),
          depError ? h('div', { className: 'dshwd-alert', role: 'alert' }, depError) : null,
        ),
      ),
    ),
  )
}
