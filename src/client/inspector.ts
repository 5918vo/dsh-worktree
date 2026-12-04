import { h } from './ui'
import type { TaskView } from '../models'
import { criteria, criteriaProgress, mergeSummaryText, shortSha, taskMergeSummary, type MergeSummary } from './model'
import { displayPath, pathParts } from './format'
import { readLive } from './live-session'
import { SYNC_BUSY, manualSyncCommand, mergePreviewFiles, mergeRiskChip, previewFilesText, previewNoCheck, syncApplicable } from './review-surfaces'

export interface InspectorProps {
  t: any
  taskView: TaskView
  archived: boolean
  previewState: any
  /** Raw session projections `values`, when a live session is available. */
  live?: any
  /** Per-action blockers, already localized; merge reasons drive the summary. */
  mergeReasons?: string[]
  baseSha: string
  headSha: string
  baseLabel: string
  busy: string
  canArchive: boolean
  archiveReason: string
  stashes: any[]
  partialRestore: any
  /** Whether the bound session is currently running a turn. */
  running: boolean
  /** Pending interaction kind while the session waits on the user. */
  pending: string
  /** Narrow container: the inspector is an overlay drawer and needs a close. */
  narrow?: boolean
  onClose?: () => void
  onCopy: (text: string) => void
  /** Open the worktree in a local external tool (terminal / explorer / editor). */
  onOpenWorktree?: (target: 'explorer' | 'terminal' | 'editor') => void
  /** Send the base-sync instruction for the given preview files. */
  onSyncBaseline: (files: string[]) => void
  /** Directly merge/rebase base into the task worktree via git. */
  onGitSync?: (mode: 'merge' | 'rebase') => void
  /** Push the task branch to remote. */
  onPush?: () => void
  /** Push and create a GitHub PR via `gh`. */
  onCreatePr?: () => void
  onArchive: () => void
  onUnarchive: () => void
  onCleanup: () => void
  onDelete: () => void
  onRestore: () => void
  onViewStash: (sha: string) => void
  onApplyStash: (sha: string) => void
  onDropStash: (sha: string) => void
}

export function Inspector(props: InspectorProps) {
  const { t, taskView } = props
  const task = taskView.task
  const snap = taskView.snapshot
  const state = props.previewState || { phase: 'idle' }
  const preview = state.phase === 'ready' ? state.preview : state.previous && state.previous.preview
  const error = state.phase === 'error' ? state.message : ''
  const merged = (snap.merged === true) || snap.status === 'merged' || (snap.status === 'cleaned' && !!task.mergedAt)
  const cleaned = snap.status === 'cleaned'
  // Only treat merge gate reasons as "blocked" when the task actually has
  // commits eligible for merging; merged, cleaned or no-commit tasks show
  // their true status instead of a false alarm.
  const mergeApplicable = !cleaned && !(merged && !snap.postMergeAhead) && (Number(snap.worktree && snap.worktree.ahead) > 0 || Number(snap.postMergeAhead) > 0)
  const gateBlocked = mergeApplicable && Array.isArray(props.mergeReasons) && props.mergeReasons.length > 0
  // A busy or stashed task must not lose its worktree/record from under it.
  const agentBusy = props.running || !!props.pending
  const reviewing = snap.status === 'reviewing'
  const hasStashes = Array.isArray(props.stashes) && props.stashes.length > 0
  const summary: MergeSummary = gateBlocked ? { key: 'blocked', tone: 'warn' } : taskMergeSummary(snap, task, preview, state.phase, error)
  const dotClass = summary.tone === 'err' ? 'dshwd-text-err' : summary.tone === 'warn' ? 'dshwd-text-warn' : summary.tone === 'ok' ? 'dshwd-text-ok' : 'dshwd-text-muted'
  const ahead = Number(snap.worktree && snap.worktree.ahead) || 0
  const dirty = Number(snap.worktree && snap.worktree.dirtyCount) || 0
  const cItems = criteria(task, snap.status)
  const cProg = criteriaProgress(cItems)
  const hasConflict = !!(preview && preview.conflict)
  const isZh = String(t.publish || '').includes('发布')
  const ledCell = (label: string, value: string, tone: 'pass' | 'warn' | 'err' | '') =>
    h(
      'div',
      { className: 'dshwd-led-cell' + (tone ? ' dshwd-led-cell--' + tone : '') },
      h('span', { className: 'dshwd-led-k' }, label),
      h('span', { className: 'dshwd-led-v' }, value),
    )
  // Merge-preview extras: one risk chip, the files it is about, and the
  // base-sync escape hatch. All live inside the merge-check section so the
  // panel never stacks two near-identical warnings.
  const risk = mergeRiskChip(t, preview)
  const riskFiles = mergePreviewFiles(preview)
  const canSync = !merged && syncApplicable(preview)
  const syncing = props.busy === SYNC_BUSY
  // A task without a session has nobody to send the instruction to, so the only
  // honest affordance is the manual one: copy the merge command for its
  // worktree. A disabled button that says "create a session first" points at a
  // capability this task does not have.
  const manualSync = !task.sessionId
  const syncCommand = manualSync ? manualSyncCommand(task) : ''
  const syncDisabled = manualSync ? !syncCommand : props.running === true || props.busy !== ''
  const syncTitle = manualSync ? t.syncManualHint : props.running === true ? t.acceptAgentRunning : undefined
  const riskNode = risk || canSync
    ? h('div', { style: { marginTop: '8px', display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' } },
      risk
        ? h('span', { className: 'dshwd-chip' + (risk.tone === 'err' ? ' dshwd-err' : risk.tone === 'warn' ? ' dshwd-warn' : '') }, risk.label)
        : null,
      canSync && props.onGitSync && !cleaned && dirty === 0 && !agentBusy
        ? h('button', {
          className: 'dshwd-btn dshwd-btn-mini',
          disabled: props.busy !== '',
          title: t.gitSyncHint,
          onClick: () => props.onGitSync!('merge'),
        }, props.busy === 'sync-git' ? t.syncingBaseline : t.gitSyncBtn)
        : null,
      canSync
        ? h('button', {
          className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
          disabled: syncDisabled,
          title: syncTitle,
          onClick: () => {
            if (syncDisabled) return
            if (manualSync) props.onCopy(syncCommand)
            else props.onSyncBaseline(riskFiles)
          },
        }, manualSync ? t.syncManual : syncing ? t.syncingBaseline : t.syncBaseline)
        : null,
      canSync && props.onGitSync && !cleaned && dirty === 0 && !agentBusy
        ? h('button', {
          className: 'dshwd-btn dshwd-btn-mini',
          disabled: props.busy !== '',
          title: t.gitSyncHint,
          onClick: () => props.onGitSync!('merge'),
        }, props.busy === 'sync-git' ? t.syncingBaseline : t.gitSyncBtn)
        : null,
      canSync && manualSync
        ? h('div', { style: { flexBasis: '100%', fontSize: '11px', color: 'var(--text-3)', lineHeight: '1.5' } }, t.syncManualHint)
        : null)
    : null
  const worktree = displayPath(task.worktreePath)
  // The session can still be running in the base checkout (or another dir)
  // while the task is published; compare normalised paths so Windows casing
  // and trailing separators do not raise a false warning.
  const liveData = readLive(props.live)
  const liveCwd = liveData && liveData.cwd ? displayPath(liveData.cwd) : ''
  const normPath = (value: string) => value.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
  const cwdOff = !!liveCwd && !!task.worktreePath && normPath(liveCwd) !== normPath(worktree)
  return h('aside', {
    className: 'dshwd-inspector',
    'aria-label': t.boardInspector,
    ...(props.narrow && props.onClose ? { role: 'dialog', 'aria-modal': 'true' } : null),
  },
    props.narrow && props.onClose
      ? h('div', { className: 'dshwd-insp-narrow-head' },
        h('span', { className: 'dshwd-insp-narrow-title' }, t.boardInspector),
        h('button', {
          className: 'dshwd-btn dshwd-btn-ghost dshwd-drawer-close',
          title: t.close,
          'aria-label': t.close,
          onClick: props.onClose,
        }, '×'))
      : null,
    // First screen is the verdict + 4-LED Flight-Check matrix: one sentence,
    // four readiness LEDs, then base/head shas and risk actions.
    h('section', { className: 'dshwd-insp-sec dshwd-insp-merge' },
      h('div', { className: 'dshwd-insp-title' }, t.mergeCheck),
      h('div', { className: 'dshwd-insp-verdict dshwd-verdict-' + (summary.tone || 'muted') },
        h('span', { className: 'dshwd-verdict-dot ' + dotClass, 'aria-hidden': 'true' }, '●'),
        h('span', { className: 'dshwd-verdict-text' }, mergeSummaryText(t, summary))),
      h(
        'div',
        { className: 'dshwd-led-matrix' },
        ledCell(isZh ? '领先提交' : 'Ahead', merged ? 'MERGED' : `+${ahead}`, merged || ahead > 0 ? 'pass' : 'warn'),
        ledCell(t.uncommitted, dirty === 0 ? 'CLEAN' : `${dirty} DIRTY`, dirty === 0 ? 'pass' : 'warn'),
        ledCell(
          t.acceptanceCriteria,
          cItems.length ? `${cProg.checked}/${cProg.total}` : 'N/A',
          cItems.length === 0 || cProg.missing === 0 ? 'pass' : 'warn',
        ),
        ledCell(
          isZh ? '冲突干跑' : 'Dry-Run',
          hasConflict ? 'CONFLICT' : preview && preview.checked ? 'CLEAR' : '—',
          hasConflict ? 'err' : preview && preview.checked ? 'pass' : '',
        ),
      ),
      h('div', { className: 'dshwd-kv', style: { marginTop: '8px' } },
        h('span', { className: 'dshwd-kv-k' }, t.boardTargetBase),
        h('span', { className: 'dshwd-kv-v dshwd-mono', title: props.baseSha }, `${props.baseLabel} @ ${shortSha(props.baseSha)}`)),
      h('div', { className: 'dshwd-kv' },
        h('span', { className: 'dshwd-kv-k' }, t.boardTaskHead),
        h('span', { className: 'dshwd-kv-v dshwd-mono', title: props.headSha ? shortSha(props.headSha) : t.boardNoCommitYet },
          props.headSha ? shortSha(props.headSha) : t.boardNoCommitYet)),
      // Blockers stay visible in the stage's blocker list until they clear.
      riskNode,
      riskFiles.length
        ? h('div', { className: 'dshwd-hint', style: { marginTop: '6px', overflowWrap: 'anywhere' } }, t.mergePreviewFiles + '：' + previewFilesText(riskFiles))
        : null,
      previewNoCheck(preview)
        ? h('div', { className: 'dshwd-hint', style: { marginTop: '6px' } }, t.mergePreviewNoCheck)
        : null,
      !cleaned && (props.onPush || props.onCreatePr)
        ? h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' } },
          props.onPush
            ? h('button', {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-mini',
              disabled: props.busy !== '' || !task.branch,
              onClick: props.onPush,
            }, props.busy === 'push' ? t.pushingBranch : t.pushBranchBtn)
            : null,
          props.onCreatePr
            ? h('button', {
              type: 'button',
              className: 'dshwd-btn dshwd-btn-mini',
              disabled: props.busy !== '' || !task.branch || merged,
              onClick: props.onCreatePr,
            }, props.busy === 'pr' ? t.creatingPr : t.createPrBtn)
            : null)
        : null),

    h('section', { className: 'dshwd-insp-sec' },
      h('div', { className: 'dshwd-insp-title' }, t.techInfo),
      h('div', { className: 'dshwd-kv' },
        h('span', { className: 'dshwd-kv-k' }, t.branchLabel),
        h('span', { className: 'dshwd-kv-path-copy' },
          h('span', { className: 'dshwd-kv-v dshwd-mono', title: task.branch }, task.branch || '—'),
          task.branch
            ? h('button', {
              className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-copy',
              title: t.copyBranch,
              'aria-label': t.copyBranch,
              onClick: () => props.onCopy(task.branch),
            }, '⧉')
            : null)),
      h('div', { className: 'dshwd-kv' },
        h('span', { className: 'dshwd-kv-k' }, t.session),
        h('span', { className: 'dshwd-kv-path-copy' },
          h('span', { className: 'dshwd-kv-v dshwd-mono', title: task.sessionId || '' }, task.sessionId || '—'),
          task.sessionId
            ? h('button', {
              className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-copy',
              title: t.copySessionId,
              'aria-label': t.copySessionId,
              onClick: () => props.onCopy(String(task.sessionId)),
            }, '⧉')
            : null)),
      // "Working directory" only earns a row when the session runs somewhere
      // other than the worktree; otherwise it repeats the path below verbatim.
      liveCwd && liveCwd !== worktree
        ? h('div', { className: 'dshwd-kv dshwd-kv-live', style: { alignItems: 'flex-start' } },
          h('span', { className: 'dshwd-kv-k' }, t.liveCwd),
          h('span', { className: 'dshwd-kv-live-value' },
            h('span', { className: 'dshwd-kv-v dshwd-mono dshwd-path-wrap', title: liveCwd },
              pathParts(liveCwd).map((seg, i) => h('span', { key: i }, seg, h('wbr')))),
            cwdOff ? h('span', { className: 'dshwd-chip dshwd-warn dshwd-chip-sm', title: t.liveCwdOff }, t.liveCwdOff) : null))
        : null,
      // One worktree path only (the row *is* the copy affordance). Segments wrap
      // at separators, so a long path breaks at directory boundaries.
      h('div', { className: 'dshwd-kv dshwd-kv-path', style: { alignItems: 'flex-start' } },
        h('span', { className: 'dshwd-kv-k' }, t.worktree),
        h('span', { className: 'dshwd-kv-path-copy' },
          h('span', { className: 'dshwd-kv-v dshwd-mono dshwd-path-wrap', title: cleaned ? '' : worktree },
            cleaned ? t.cleaned : pathParts(worktree).map((seg, i) => h('span', { key: i }, seg, h('wbr')))),
          cleaned
            ? null
            : h('button', {
              className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-copy',
              title: t.copyWorktree,
              'aria-label': t.copyWorktree,
              onClick: () => props.onCopy(task.worktreePath),
            }, '⧉'))),
      !cleaned && props.onOpenWorktree
        ? h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' } },
          h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-mini', disabled: props.busy !== '', onClick: () => props.onOpenWorktree!('terminal') }, t.openInTerminal),
          h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-mini', disabled: props.busy !== '', onClick: () => props.onOpenWorktree!('explorer') }, t.openInExplorer),
          h('button', { type: 'button', className: 'dshwd-btn dshwd-btn-mini', disabled: props.busy !== '', onClick: () => props.onOpenWorktree!('editor') }, t.openInEditor))
        : null),

    h('section', { className: 'dshwd-insp-sec' },
      h('div', { className: 'dshwd-insp-title' }, t.lifecycle),
      h('div', { className: 'dshwd-kv' },
        h('span', { className: 'dshwd-kv-k' }, t.uncommitted),
        h('span', { className: 'dshwd-kv-v ' + (dirty ? 'dshwd-text-warn' : 'dshwd-text-ok') }, dirty ? `${dirty} ${t.changesUnit}` : t.clean)),
      props.partialRestore
        ? h('div', { className: 'dshwd-alert', style: { marginTop: '8px' } },
          h('div', null, props.partialRestore.reason || t.restoreFailed),
          h('button', {
            className: 'dshwd-btn',
            style: { marginTop: '6px' },
            disabled: props.busy !== '',
            onClick: props.onRestore,
          }, t.restoreOriginalBranch))
        : null,
      // Archive is reversible and stays a normal action; the destructive pair
      // is grouped under its own heading with graded weight (outline cleanup vs
      // solid delete), so the two never read as equal-weight neighbours.
      h('div', { style: { marginTop: '8px' } },
        h('button', {
          className: 'dshwd-btn',
          disabled: props.busy !== '' || (!props.canArchive && !props.archived),
          title: !props.canArchive && !props.archived ? props.archiveReason : undefined,
          onClick: props.archived ? props.onUnarchive : props.onArchive,
        }, props.archived ? t.unarchive : t.archive)),
      h('div', { className: 'dshwd-insp-danger' },
        h('div', { className: 'dshwd-insp-title' }, t.dangerZone),
        h('div', { className: 'dshwd-danger-stack' },
          h('button', {
            className: 'dshwd-btn dshwd-btn-danger-ghost',
            disabled: props.busy !== '' || snap.status === 'cleaned' || agentBusy || reviewing || hasStashes,
            title: props.running
              ? t.acceptAgentRunning
              : props.pending
                ? t.acceptAgentPending
                : reviewing
                  ? t.reviewingBlockTitle
                  : hasStashes ? t.stashBlocksLifecycle : undefined,
            onClick: props.onCleanup,
          }, t.cleanup),
          h('button', {
            className: 'dshwd-btn dshwd-btn-danger',
            disabled: props.busy !== '' || agentBusy || reviewing || hasStashes,
            title: props.running
              ? t.acceptAgentRunning
              : props.pending
                ? t.acceptAgentPending
                : reviewing
                  ? t.reviewingBlockTitle
                  : hasStashes ? t.stashBlocksLifecycle : undefined,
            onClick: props.onDelete,
          }, t.deleteRecord)))),

    Array.isArray(props.stashes) && props.stashes.length
      ? h('section', { className: 'dshwd-insp-sec' },
        h('div', { className: 'dshwd-insp-title' }, t.stashSection),
        props.stashes.map((s: any, i: number) => h('div', { key: s.sha || i, className: 'dshwd-stash-card' },
          h('div', { className: 'dshwd-kv' },
            h('span', { className: 'dshwd-kv-k' }, s.source === 'merge' ? t.stashSourceMerge : t.stashSourceReview),
            h('span', { className: 'dshwd-kv-v dshwd-mono' }, String(s.sha || s.ref || '').slice(0, 8) || '—')),
          s.files && s.files.length
            ? h('div', { className: 'dshwd-hint', style: { overflowWrap: 'anywhere' } }, s.files.slice(0, 6).join('、'))
            : null,
          s.unverified
            ? h('div', { className: 'dshwd-hint dshwd-text-warn' }, t.stashUnverified)
            : null,
          h('div', { className: 'dshwd-stash-actions' },
            h('button', { className: 'dshwd-btn dshwd-btn-ghost', disabled: props.busy !== '', onClick: () => props.onViewStash(s.sha) }, t.stashViewFiles),
            h('button', { className: 'dshwd-btn dshwd-btn-ghost', disabled: props.busy !== '' || !s.sha || s.unverified, onClick: () => props.onApplyStash(s.sha) }, t.stashApply),
            h('button', { className: 'dshwd-btn dshwd-btn-ghost dshwd-text-err', disabled: props.busy !== '', onClick: () => props.onDropStash(s.sha) }, t.stashDrop)))))
      : null)
}
