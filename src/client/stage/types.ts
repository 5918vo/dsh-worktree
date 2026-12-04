import { h } from '../ui'
import type { TaskDiff, TaskView } from '../../models'
import type { BoardAction, BoardCta } from '../model'
import type { SessionHealth } from '../task-attention'
import type { TimelineEntry } from '../timeline'
import { fill } from '../markdown'

export type BoardTab = 'overview' | 'live' | 'diff'

export type DependencyRowItem = { id: string; title: string; done: boolean; missing?: boolean }

export interface StageProps {
  t: any
  taskView: TaskView
  projectName: string
  running: boolean
  /** Pending interaction kind when the session is waiting on the user. */
  pendingKind?: string
  /** How the session's last turn ended, when it did not end cleanly. */
  health?: SessionHealth | null
  tab: BoardTab
  onTab: (tab: BoardTab) => void
  ctas: BoardCta
  disabledActions: Record<string, string | undefined>
  /** Per-action blockers, already localized, in display order. */
  actionReasons?: Partial<Record<string, string[]>>
  onAction: (action: BoardAction) => void
  /** A criterion write is in flight; the checkboxes stay disabled. */
  criteriaBusy?: boolean
  /** Toggle one acceptance criterion; omitted keeps the checklist read-only. */
  onToggleCriterion?: (text: string, checked: boolean) => void
  /** Copy the acceptance report; omitted hides the entry (SSR / tests). */
  onCopyReport?: () => void
  /** Download the acceptance report as `.md`; omitted hides the entry. */
  onDownloadReport?: () => void
  /** A report action is in flight; both report buttons stay disabled. */
  reportBusy?: boolean
  /** Persist tags / priority / notes / dependencies / deadline; omitted keeps the info block read-only. */
  onSaveMeta?: (patch: {
    tags?: string[]
    priority?: string
    notes?: string
    dependsOn?: string[]
    dueAt?: number | null
    estimate?: number | null
  }) => Promise<void>
  /** A metadata write is in flight; the editors stay disabled. */
  metaBusy?: boolean
  /** Start or stop the manual work timer; omitted keeps the clock read-only. */
  onTimer?: (action: 'start' | 'stop') => Promise<void>
  /** Project-configured setup/verify commands and runners. */
  projectSetupCommand?: string
  projectVerifyCommand?: string
  onRunSetup?: () => void
  onRunVerify?: () => void
  commandBusy?: string
  /** Current prerequisites with their state, in `dependsOn` order (computed by the board). */
  dependencyItems?: DependencyRowItem[]
  /** Same-project tasks offered as prerequisites (self and archived rows excluded). */
  dependencyOptions?: Array<{ id: string; title: string; done: boolean }>
  entries: TimelineEntry[]
  entriesReady: boolean
  /** Raw session projections `values` for the selected session, when available. */
  live?: any
  sessionId: string
  onOpenSession: () => void
  onAbortSession?: () => void
  onStartSession: () => void
  diff: TaskDiff | null
  diffLoading: boolean
  diffError: string
  onRetryDiff: () => void
  baseSha: string
  headSha: string
  onToggleRail: () => void
  onToggleInspector: () => void
  /** Narrow container: labelled back-to-list entry, rail is an overlay. */
  narrow?: boolean
  /** Current drawer visibility, so the toggle buttons can expose aria-expanded. */
  railHidden?: boolean
  inspectorHidden?: boolean
  notice?: { message: string } | null
  onDismissNotice?: () => void
  /** Persistent note when a publish only partly succeeded (session not bound). */
  partial?: { message: string } | null
  onDismissPartial?: () => void
  onBackToList?: () => void
  /** Send a free-form prompt into this task's session. */
  onSendPrompt?: (text: string) => Promise<void>
  promptBusy?: boolean
  /** Dual-pane cockpit: dock Live Agent stream alongside Overview. */
  splitLive?: boolean
  onToggleSplitLive?: () => void
}

export function tabButton(tab: BoardTab, label: string, props: StageProps) {
  return h(
    'button',
    {
      key: tab,
      className: 'dshwd-tab' + (props.tab === tab ? ' dshwd-active' : ''),
      'aria-current': props.tab === tab ? 'page' : undefined,
      onClick: () => props.onTab(tab),
    },
    label,
  )
}

export function actionButton(t: any, action: BoardAction, labelKey: string, props: StageProps, primary: boolean) {
  if (action === 'none') {
    return h('button', { key: 'none', className: 'dshwd-btn' + (primary ? ' dshwd-btn-cta' : ''), disabled: true }, t[labelKey])
  }
  const disabled = props.disabledActions[action]
  return h(
    'button',
    {
      key: action,
      className: 'dshwd-btn' + (primary ? ' dshwd-btn-cta' : ''),
      disabled: !!disabled,
      title: disabled || undefined,
      onClick: () => {
        if (!disabled) props.onAction(action)
      },
    },
    t[labelKey],
  )
}

/** Prerequisites for display; the board supplies titles and state, ids are the fallback. */
export function dependencyRowItems(props: StageProps): DependencyRowItem[] {
  if (Array.isArray(props.dependencyItems)) return props.dependencyItems
  const ids: string[] = Array.isArray(props.taskView.task.dependsOn) ? props.taskView.task.dependsOn : []
  return ids.map((id) => ({ id, title: id, done: false }))
}

/** "Still waiting on 2: a, b" for the tasks that are neither done nor deleted. */
export function dependencyWaitingHint(t: any, items: DependencyRowItem[]): string {
  const open = items.filter((item) => !item.missing && !item.done)
  if (!open.length) return ''
  return fill(t.taskDepsWaitingHint, { n: open.length, titles: open.map((item) => item.title).join(', ') })
}

/** Map a rejected dependency save to the localized rule text. */
export function depFailureText(t: any, error: any): string {
  const message = String((error && error.message) || error || '')
  if (message.indexOf('最多') >= 0) return t.taskDepsTooMany
  if (message.indexOf('自己') >= 0) return t.taskDepsSelf
  if (message.indexOf('同一项目') >= 0) return t.taskDepsCrossProject
  if (message.indexOf('循环') >= 0) return t.taskDepsCycle
  return message || t.taskDepsHint
}
