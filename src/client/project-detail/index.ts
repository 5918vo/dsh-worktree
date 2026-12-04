import { React, h } from '../ui'
import { iconSvg } from '../icons'
import { Banner, Btn, Card, CardHead, Checkbox, CopyBtn, Icon, KV, MenuItem, Modal, Spinner, Stat, BranchCombobox, TextInput } from '../primitives'
import { useBranchInfo } from '../hooks'
import { getJson, post } from '../context'
import { copyText, cx, downloadText, relTime } from '../format'
import { resolveStatus, pendingLabel } from '../status'
import { boardStatus, boardStatusLabel } from '../model'
import { buildProjectReport, projectReportFilename } from '../project-report'
import { DEFAULT_WORKTREE_DIR } from '../../worktree-layout'
import { panelToggleAttrs, stageGridClass } from '../detail-layout'
import { ProjectInsightsCard } from './insights-card'
import { DependencyGraphCard } from './dep-graph-card'
import { RiskRadarCard } from './risk-card'

export function ProjectDetail(props: any) {
  const t = props.t
  const v = props.view
  const project = v.project
  const cfg = props.cfg || {}
  const [name, setName] = React.useState(project.name)
  const [baseBranch, setBaseBranch] = React.useState(project.baseBranch || '')
  const [dirName, setDirName] = React.useState(project.dirName || '')
  const [branchPrefix, setBranchPrefix] = React.useState(project.branchPrefix || '')
  const [copyFilesText, setCopyFilesText] = React.useState(Array.isArray(project.copyFiles) ? project.copyFiles.join('\n') : '')
  const [setupCommand, setSetupCommand] = React.useState(project.setupCommand || '')
  const [verifyCommand, setVerifyCommand] = React.useState(project.verifyCommand || '')
  const [mergeGate, setMergeGate] = React.useState(project.mergeGate || 'off')
  const [orphans, setOrphans] = React.useState(null as any[] | null)
  const branches = useBranchInfo(project.repoPath)
  const [deleteTarget, setDeleteTarget] = React.useState(null as { id: string; name: string; baseBranch: string; total: number } | null)
  const [withTasks, setWithTasks] = React.useState(false)
  const [withWorktrees, setWithWorktrees] = React.useState(false)
  const [busy, setBusy] = React.useState('')
  const [msg, setMsg] = React.useState('')
  const [err, setErr] = React.useState('')
  const [nameError, setNameError] = React.useState('')
  const [tab, setTab] = React.useState('overview')
  const saveTimer = React.useRef(null)
  const actionRef = React.useRef(false)

  const isRunning = (task: any) => !!(task && task.sessionId && props.sessionMap && props.sessionMap[task.sessionId])
  const bucketOf = (item: any): 'attention' | 'active' | 'review' | 'merged' | 'other' => {
    const status = resolveStatus(item.snapshot.status, isRunning(item.task))
    const pending = !!(item.task.sessionId && props.pendingMap && props.pendingMap[item.task.sessionId])
    if (status === 'broken' || pending) return 'attention'
    if (status === 'developing' || status === 'reviewing') return 'active'
    if (status === 'review') return 'review'
    if (status === 'merged') return 'merged'
    return 'other'
  }
  const counts = { total: v.tasks.length, attention: 0, active: 0, review: 0, merged: 0 }
  for (const item of v.tasks) {
    const bucket = bucketOf(item)
    if (bucket !== 'other') counts[bucket] += 1
  }
  const attentionTasks = v.tasks.filter((item: any) => bucketOf(item) === 'attention')
  const pendingTasks = v.tasks.filter((item: any) => !!(item.task.sessionId && props.pendingMap && props.pendingMap[item.task.sessionId]))
  const reviewingTasks = v.tasks.filter((item: any) => item.snapshot.status === 'reviewing')

  const act = async (label: string, fn: () => Promise<any>) => {
    if (actionRef.current || busy) return
    actionRef.current = true
    setBusy(label)
    setErr('')
    setMsg('')
    try {
      await fn()
      await props.onChanged()
    } catch (e: any) {
      setErr((e && e.message) || t.failed)
    } finally {
      actionRef.current = false
      setBusy('')
    }
  }

  const save = () => {
    if (busy) return
    if (!name.trim()) {
      setNameError(t.requiredField)
      window.requestAnimationFrame(() => document.getElementById('dshw-project-name')?.focus())
      return
    }
    setNameError('')
    void act('save', async () => {
      await post('projects/update', {
        id: project.id,
        name: name.trim(),
        baseBranch,
        dirName,
        branchPrefix,
        copyFiles: copyFilesText,
        setupCommand,
        verifyCommand,
        mergeGate,
      })
      setMsg(t.saved)
      if (saveTimer.current) window.clearTimeout(saveTimer.current)
      saveTimer.current = window.setTimeout(() => setMsg(''), 3200)
    })
  }

  React.useEffect(
    () => () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current)
    },
    [],
  )

  const openDelete = () => {
    setDeleteTarget({ id: project.id, name: project.name, baseBranch: project.baseBranch || '', total: counts.total })
    setWithTasks(false)
    setWithWorktrees(false)
    setErr('')
  }
  const closeDelete = () => {
    if (busy === 'del') return
    setDeleteTarget(null)
    setErr('')
  }

  const remove = () => {
    const target = deleteTarget
    if (!target) return
    void act('del', async () => {
      await post('projects/delete', { id: target.id, withTasks, withWorktrees: withTasks && withWorktrees })
      setDeleteTarget(null)
      props.onDeleted()
      props.notify(String(t.projectDeleted).replace('{name}', target.name))
    })
  }

  const branchHint =
    branches.status === 'loading'
      ? t.loadingBranches
      : branches.status === 'error'
        ? h('span', null, t.loadBranchesFailed, ' ', h('button', { type: 'button', className: 'dshw-link-btn', onClick: branches.retry }, t.retry))
        : null
  const branchControl = branches.data
    ? h(BranchCombobox, { t, value: baseBranch, onChange: setBaseBranch, branchInfo: branches.data, id: 'dshw-project-base' })
    : h(TextInput, { id: 'dshw-project-base', value: baseBranch, onChange: (e: any) => setBaseBranch(e.target.value), placeholder: t.baseBranch })

  const deleteModal = deleteTarget
    ? h(
        Modal,
        {
          t,
          title: t.deleteProjectTitle,
          subtitle: deleteTarget.name,
          icon: 'trash',
          tone: 'danger',
          size: 'sm',
          busy: busy === 'del',
          onClose: closeDelete,
          footer: [
            h(Btn, { key: 'c', onClick: closeDelete, disabled: busy === 'del', 'data-modal-autofocus': true }, t.cancel),
            h(
              Btn,
              {
                key: 'ok',
                variant: 'danger',
                disabled: busy === 'del' || (deleteTarget.total > 0 && !withTasks) || reviewingTasks.length > 0,
                onClick: remove,
              },
              busy === 'del' ? h(Spinner) : null,
              busy === 'del' ? t.deleting : t.deleteProjectConfirm,
            ),
          ],
        },
        deleteTarget.total > 0
          ? h(Banner, { tone: 'warn', icon: 'alert', title: String(t.deleteProjectWarning).replace('{n}', String(deleteTarget.total)) }, t.deleteProjectWarningHint)
          : h(Banner, { tone: 'info', icon: 'info' }, t.deleteProjectEmptyHint),
        reviewingTasks.length ? h(Banner, { tone: 'warn', icon: 'alert', title: t.reviewingBlockTitle }, t.reviewingBlockHint) : null,
        h('div', { className: 'dshw-info-table' }, h(KV, { label: t.deleteProjectBase }, h('span', { className: 'dshw-mono' }, deleteTarget.baseBranch))),
        deleteTarget.total > 0
          ? h(Checkbox, {
              className: 'dshw-check',
              checked: withTasks,
              onChange: (next: boolean) => setWithTasks(next),
              label: h('span', { className: 'dshw-check-copy' }, t.withTasks),
            })
          : null,
        deleteTarget.total > 0
          ? h(Checkbox, {
              className: 'dshw-check',
              checked: withWorktrees,
              disabled: !withTasks,
              onChange: (next: boolean) => setWithWorktrees(next),
              label: h('span', { className: 'dshw-check-copy' }, t.withWorktrees, h('small', { id: 'dshw-delete-worktrees-hint' }, t.withWorktreesHint)),
            })
          : null,
        err ? h('div', { className: 'dshw-err', role: 'alert' }, h(Icon, { name: 'alert' }), h('span', null, err)) : null,
      )
    : null

  const tabBtn = (key: string, label: any) =>
    h('button', { type: 'button', className: 'dshw-tab' + (tab === key ? ' dshw-tab--on' : ''), onClick: () => setTab(key) }, label)

  const topbar = h(
    'div',
    { className: 'dshw-topbar' },
    h(
      'div',
      { className: 'dshw-topbar-left' },
      props.onToggleRail
        ? h(
            'button',
            {
              type: 'button',
              className: 'dshw-btn dshw-btn--ghost dshw-btn--sm',
              title: props.railHidden ? t.expand : t.collapse,
              'aria-label': props.railHidden ? t.expand : t.collapse,
              onClick: () => props.onToggleRail(),
            },
            props.narrow ? [h('span', { key: 'i', 'aria-hidden': 'true' }, '‹'), h('span', { key: 't', className: 'dshwd-btn-label' }, t.backToList)] : iconSvg('panelLeft', 16),
          )
        : null,
      h(
        'div',
        { className: 'dshw-breadcrumb' },
        h(Icon, { name: 'folder' }),
        h('strong', null, project.name),
        h('span', null, '/'),
        h('span', { className: 'dshw-mono' }, project.repoPath),
      ),
    ),
    h(
      'div',
      { className: 'dshw-topbar-right' },
      h('span', { className: 'dshw-mono dshwd-topbar-count', style: { fontSize: '11px', color: 'var(--dshw-text-3)' } }, counts.total + ' ' + t.taskUnit),
      props.onToggleInspector
        ? h('button', { type: 'button', className: 'dshw-btn dshw-btn--ghost dshw-btn--sm', ...panelToggleAttrs(!!props.inspectorHidden, t), onClick: () => props.onToggleInspector() }, iconSvg('panelRight', 16))
        : null,
    ),
  )

  const stageHead = h(
    'header',
    { className: 'dshw-stage-head' },
    h(
      'div',
      { className: 'dshw-stage-title-row' },
      h(
        'div',
        { style: { minWidth: 0 } },
        h('h1', { className: 'dshw-stage-title' }, project.name),
        h(
          'div',
          { className: 'dshw-stage-sub' },
          h('span', { className: 'dshw-mono' }, project.repoPath),
          h(CopyBtn, { text: project.repoPath, label: t.copyRepoPath, t, notify: props.notify }),
        ),
      ),
      h(
        'div',
        { style: { display: 'flex', gap: '8px', flexShrink: 0 } },
        h(Btn, { icon: 'play', onClick: () => props.onPublish(project) }, t.publish),
        h(
          'details',
          { className: 'dshw-menu' },
          h('summary', { className: 'dshw-icon-btn', 'aria-label': t.operations, title: t.operations }, h(Icon, { name: 'more' })),
          h(
            'div',
            { className: 'dshw-menu-pop' },
            h(MenuItem, { icon: 'plus', onClick: () => props.onPublish(project) }, t.publish),
            h(
              MenuItem,
              {
                icon: 'copy',
                onClick: () => {
                  void copyText(project.repoPath).then((ok) => props.notify(ok ? t.copied : t.copyFailed, ok ? 'ok' : 'error'))
                },
              },
              t.copyRepoPath,
            ),
          ),
        ),
      ),
    ),
    h('nav', { className: 'dshw-tabs' }, tabBtn('overview', t.overview), tabBtn('settings', t.projectSettings)),
  )

  const recent = v.tasks
    .slice()
    .sort((a: any, b: any) => (b.task.updatedAt || b.task.createdAt || 0) - (a.task.updatedAt || a.task.createdAt || 0))
    .slice(0, 6)

  const projectReportText = () =>
    buildProjectReport({
      project,
      views: v.tasks,
      t,
      statusLabel: (item: any) => boardStatusLabel(t, boardStatus(item.snapshot.status, isRunning(item.task))),
    })
  const copyProjectReport = async () => {
    if (actionRef.current || busy) return
    actionRef.current = true
    setBusy('report')
    try {
      const ok = await copyText(projectReportText())
      if (!ok) throw new Error(t.reportFailed)
      if (props.notify) props.notify(t.projectReportCopied)
    } catch (e: any) {
      if (props.notify) props.notify(String((e && e.message) || t.reportFailed), true)
    } finally {
      actionRef.current = false
      setBusy('')
    }
  }
  const downloadProjectReport = () => {
    if (actionRef.current || busy) return
    actionRef.current = true
    setBusy('report')
    try {
      if (!downloadText(projectReportText(), projectReportFilename(project))) throw new Error(t.reportFailed)
      if (props.notify) props.notify(t.projectReportDownloaded)
    } catch (e: any) {
      if (props.notify) props.notify(String((e && e.message) || t.reportFailed), true)
    } finally {
      actionRef.current = false
      setBusy('')
    }
  }

  const overviewBody = h(
    'div',
    { className: 'dshw-stage-body' },
    h(
      'div',
      { className: 'dshw-measure' },
      err ? h('div', { className: 'dshw-err', role: 'alert', style: { marginBottom: '16px' } }, h(Icon, { name: 'alert' }), h('span', null, err)) : null,
      h(
        'div',
        { className: 'dshw-stats' },
        h(Stat, { label: t.attentionStat, value: counts.attention, icon: 'alert', tone: 'warn' }),
        h(Stat, { label: t.activeTasks, value: counts.active, icon: 'terminal', tone: 'brand' }),
        h(Stat, { label: t.reviewTasks, value: counts.review, icon: 'clock', tone: 'warn' }),
        h(Stat, { label: t.mergedTasks, value: counts.merged, icon: 'branch', tone: 'success' }),
      ),
      attentionTasks.length
        ? h(
            'div',
            { className: 'dshw-attention' },
            h(Icon, { name: 'clock' }),
            h('span', null, String(t.attention).replace('{n}', String(attentionTasks.length))),
            pendingTasks.length
              ? h('button', { type: 'button', className: 'dshw-link-btn', onClick: () => props.onSelectTask(pendingTasks[0].task.id, project.id) }, t.view)
              : null,
          )
        : null,
      pendingTasks.length
        ? h(
            Card,
            null,
            h(CardHead, { icon: 'message', title: t.attentionPending }),
            h(
              'div',
              { className: 'dshw-acts' },
              pendingTasks.map((item: any) =>
                h(
                  'button',
                  {
                    key: item.task.id,
                    type: 'button',
                    className: 'dshw-act-row',
                    onClick: () => props.onSelectTask(item.task.id, project.id),
                  },
                  h('span', { className: 'dshw-act-dot dshw-act-dot--review' }),
                  h('span', { className: 'dshw-act-title' }, item.task.title),
                  h('span', { className: 'dshw-act-time dshw-mono' }, pendingLabel(t, props.pendingMap[item.task.sessionId])),
                ),
              ),
            ),
          )
        : null,
      h(ProjectInsightsCard, { t, tasks: v.tasks }),
      h(DependencyGraphCard, { t, projectId: project.id, tasks: v.tasks, onSelectTask: props.onSelectTask }),
      h(RiskRadarCard, { t, tasks: v.tasks, onSelectTask: props.onSelectTask }),
      h(
        Card,
        null,
        h(CardHead, { icon: 'file', title: t.projectReport }),
        h('div', { className: 'dshw-hint', style: { marginBottom: '10px' } }, t.projectReportHint),
        h(
          'div',
          { style: { display: 'flex', gap: '8px' } },
          h(Btn, { size: 'sm', icon: 'copy', disabled: busy === 'report', onClick: () => void copyProjectReport() }, t.projectReportCopy),
          h(Btn, { size: 'sm', icon: 'file', disabled: busy === 'report', onClick: downloadProjectReport }, t.projectReportDownload),
        ),
      ),
      h(
        Card,
        null,
        h(CardHead, { icon: 'trash', title: t.projectMaintenance }),
        h('div', { className: 'dshw-hint', style: { marginBottom: '10px' } }, t.projectMaintenanceHint),
        h(
          'div',
          { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
          h(
            Btn,
            {
              size: 'sm',
              icon: 'trash',
              disabled: busy !== '' || v.tasks.filter((item: any) => !!item.task.mergedAt && !item.task.cleanedAt).length === 0,
              onClick: () => {
                void act('cleanup-merged', async () => {
                  const res: any = await post('projects/cleanup-merged', { id: project.id, deleteBranch: false })
                  const n = Array.isArray(res?.cleaned) ? res.cleaned.length : 0
                  const s = Array.isArray(res?.skipped) ? res.skipped.length : 0
                  props.notify(
                    s > 0
                      ? String(t.projectCleanupMergedPartial).replace('{n}', String(n)).replace('{s}', String(s))
                      : String(t.projectCleanupMergedDone).replace('{n}', String(n)),
                  )
                })
              },
            },
            String(t.projectCleanupMergedBtn).replace('{n}', String(v.tasks.filter((item: any) => !!item.task.mergedAt && !item.task.cleanedAt).length)),
          ),
          h(
            Btn,
            {
              size: 'sm',
              icon: 'search',
              disabled: busy !== '',
              onClick: () => {
                void act('scan-orphans', async () => {
                  const res: any = await getJson('projects/orphans?id=' + encodeURIComponent(project.id))
                  const list = Array.isArray(res?.orphans) ? res.orphans : []
                  setOrphans(list)
                  if (!list.length) props.notify(t.projectOrphansNone)
                })
              },
            },
            t.projectScanOrphansBtn,
          ),
          orphans && orphans.length > 0
            ? h(
                Btn,
                {
                  variant: 'danger',
                  size: 'sm',
                  icon: 'trash',
                  disabled: busy !== '',
                  onClick: () => {
                    void act('prune-orphans', async () => {
                      const res: any = await post('projects/prune-orphans', { id: project.id })
                      const n = Array.isArray(res?.removed) ? res.removed.length : 0
                      setOrphans([])
                      props.notify(String(t.projectOrphansPruned).replace('{n}', String(n)))
                    })
                  },
                },
                String(t.projectPruneOrphansBtn).replace('{n}', String(orphans.length)),
              )
            : null,
        ),
        orphans
          ? orphans.length === 0
            ? h('div', { className: 'dshw-hint', style: { marginTop: '8px' } }, t.projectOrphansNone)
            : h(
                'ul',
                { style: { margin: '8px 0 0', paddingLeft: '18px', fontSize: '12px' } },
                orphans.map((o: any, i: number) =>
                  h('li', { key: o.path || i, className: 'dshw-mono' }, o.path + (o.branch ? ` (${o.branch})` : '') + (o.exists ? '' : ' · ' + t.projectOrphanMissing)),
                ),
              )
          : null,
      ),
      h(
        Card,
        null,
        h(CardHead, { title: t.lastActivity }),
        recent.length
          ? h(
              'div',
              { className: 'dshw-acts' },
              recent.map((item: any) => {
                const st = resolveStatus(item.snapshot.status, isRunning(item.task))
                return h(
                  'button',
                  {
                    key: item.task.id,
                    type: 'button',
                    className: 'dshw-act-row',
                    onClick: () => props.onSelectTask(item.task.id, project.id),
                  },
                  h('span', { className: 'dshw-act-dot dshw-act-dot--' + st }),
                  h('span', { className: 'dshw-act-title' }, item.task.title),
                  h('span', { className: 'dshw-act-time dshw-mono' }, relTime(item.task.updatedAt || item.task.createdAt, t)),
                )
              }),
            )
          : h('div', { className: 'dshw-hint' }, t.noTasks),
      ),
    ),
  )

  const settingsBody = h(
    'div',
    { className: 'dshw-stage-body' },
    h(
      'div',
      { className: 'dshw-measure' },
      h(
        Card,
        null,
        h(CardHead, { icon: 'sliders', title: t.projectSettings }),
        h('p', { className: 'dshw-card-sub' }, t.projectSettingsHint),
        h(
          'form',
          {
            onSubmit: (e: any) => {
              e.preventDefault()
              save()
            },
          },
          h(
            'div',
            { className: 'dshw-form-rows' },
            h(
              'div',
              { className: 'dshw-form-row' },
              h('label', { htmlFor: 'dshw-project-name' }, t.projectName),
              h(
                'div',
                null,
                h('input', {
                  id: 'dshw-project-name',
                  className: cx('dshw-input', nameError && 'dshw-invalid'),
                  value: name,
                  'aria-invalid': nameError ? 'true' : 'false',
                  'aria-describedby': nameError ? 'dshw-project-name-error' : undefined,
                  onChange: (e: any) => {
                    setName(e.target.value)
                    setNameError('')
                  },
                }),
                nameError ? h('div', { className: 'dshw-err', id: 'dshw-project-name-error', role: 'alert' }, h(Icon, { name: 'alert' }), h('span', null, nameError)) : null,
              ),
            ),
            h(
              'div',
              { className: 'dshw-form-row' },
              h('label', { htmlFor: 'dshw-project-base' }, t.defaultBase),
              h('div', null, branchControl, branchHint ? h('div', { className: 'dshw-hint' }, branchHint) : null),
            ),
            h(
              'div',
              { className: 'dshw-form-row' },
              h('label', { htmlFor: 'dshw-project-prefix' }, t.branchPrefix),
              h(
                'div',
                null,
                h('input', {
                  id: 'dshw-project-prefix',
                  className: 'dshw-input dshw-mono',
                  value: branchPrefix,
                  placeholder: 'dsh-wt/',
                  onChange: (e: any) => setBranchPrefix(e.target.value),
                }),
                h('div', { className: 'dshw-hint' }, t.branchPrefixHint),
              ),
            ),
            h(
              'div',
              { className: 'dshw-form-row' },
              h('label', { htmlFor: 'dshw-project-dir' }, t.worktreeDirName),
              h(
                'div',
                null,
                h('input', {
                  id: 'dshw-project-dir',
                  className: 'dshw-input dshw-mono',
                  value: dirName,
                  placeholder: cfg.dirName || DEFAULT_WORKTREE_DIR,
                  onChange: (e: any) => setDirName(e.target.value),
                }),
                h('div', { className: 'dshw-hint' }, t.worktreeDirHint),
              ),
            ),
            h(
              'div',
              { className: 'dshw-form-row' },
              h('label', { htmlFor: 'dshw-project-copy-files' }, t.projectCopyFiles),
              h(
                'div',
                null,
                h('textarea', {
                  id: 'dshw-project-copy-files',
                  className: 'dshw-input dshw-mono',
                  rows: 3,
                  value: copyFilesText,
                  placeholder: '.env\n.env.local',
                  onChange: (e: any) => setCopyFilesText(e.target.value),
                }),
                h('div', { className: 'dshw-hint' }, t.projectCopyFilesHint),
              ),
            ),
            h(
              'div',
              { className: 'dshw-form-row' },
              h('label', { htmlFor: 'dshw-project-setup-cmd' }, t.projectSetupCommand),
              h(
                'div',
                null,
                h('input', {
                  id: 'dshw-project-setup-cmd',
                  className: 'dshw-input dshw-mono',
                  value: setupCommand,
                  placeholder: 'npm ci',
                  onChange: (e: any) => setSetupCommand(e.target.value),
                }),
                h('div', { className: 'dshw-hint' }, t.projectSetupCommandHint),
              ),
            ),
            h(
              'div',
              { className: 'dshw-form-row' },
              h('label', { htmlFor: 'dshw-project-verify-cmd' }, t.projectVerifyCommand),
              h(
                'div',
                null,
                h('input', {
                  id: 'dshw-project-verify-cmd',
                  className: 'dshw-input dshw-mono',
                  value: verifyCommand,
                  placeholder: 'npm test',
                  onChange: (e: any) => setVerifyCommand(e.target.value),
                }),
                h('div', { className: 'dshw-hint' }, t.projectVerifyCommandHint),
              ),
            ),
            h(
              'div',
              { className: 'dshw-form-row' },
              h('label', { htmlFor: 'dshw-project-merge-gate' }, t.mergeGate),
              h(
                'div',
                null,
                h(
                  'select',
                  {
                    id: 'dshw-project-merge-gate',
                    className: 'dshw-input',
                    value: mergeGate,
                    onChange: (e: any) => setMergeGate(e.target.value),
                  },
                  h('option', { value: 'off' }, t.mergeGateOff),
                  h('option', { value: 'criteria' }, t.mergeGateCriteria),
                  h('option', { value: 'verify' }, t.mergeGateVerify),
                  h('option', { value: 'both' }, t.mergeGateBoth),
                ),
                h('div', { className: 'dshw-hint' }, t.mergeGateHint),
              ),
            ),
          ),
          h(
            'div',
            { className: 'dshw-form-foot' },
            h(Btn, { variant: 'primary', type: 'submit', disabled: busy !== '' }, busy === 'save' ? h(Spinner) : null, busy === 'save' ? t.saving : t.save),
            h('span', { className: 'dshw-save-state', role: 'status' }, msg ? [h(Icon, { key: 'i', name: 'check' }), h('span', { key: 's' }, msg)] : null),
          ),
          err ? h('div', { className: 'dshw-err', role: 'alert' }, h(Icon, { name: 'alert' }), h('span', null, err)) : null,
        ),
      ),
    ),
  )

  const inspector = h(
    'aside',
    { className: 'dshw-inspector' },
    h(
      Card,
      { danger: true },
      h(CardHead, { icon: 'alert', title: t.deleteProject }),
      h('p', { className: 'dshw-card-sub' }, t.deleteProjectCardHint),
      reviewingTasks.length
        ? h('div', { className: 'dshw-hint', style: { marginBottom: '8px' } }, h(Icon, { name: 'alert' }), h('span', null, t.reviewingBlockHint))
        : null,
      h(Btn, { variant: 'danger', icon: 'trash', disabled: busy !== '' || reviewingTasks.length > 0, onClick: openDelete }, t.deleteProject),
    ),
  )

  return h(
    'div',
    { className: stageGridClass(!!props.inspectorHidden) },
    h('div', { className: 'dshw-stage' }, topbar, stageHead, tab === 'settings' ? settingsBody : overviewBody),
    inspector,
    deleteModal,
  )
}
