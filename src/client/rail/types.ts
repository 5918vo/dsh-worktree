import type { ProjectView, TaskView } from '../../models'
import type { BoardFilter, BoardTheme } from '../model'
import type { SavedView } from '../saved-views'
import type { QuickAction, SessionHealth, TaskAttention } from '../task-attention'
import type { EnvironmentInfo } from '../environment'
import type { DependencyStatus } from '../../task-deps'

export type RailEmptyKind = '' | 'search' | 'tag' | 'filter' | 'no-projects' | 'no-tasks'

export interface RailProps {
  t: any
  views: ProjectView[]
  projectCount: number
  selectedTaskId: string
  selectedProjectId: string
  query: string
  filter: BoardFilter
  /** Tag options available in the current task set; empty hides the filter. */
  tags?: string[]
  tagFilter?: string
  onTagFilter?: (tag: string) => void
  showArchived: boolean
  archivedCount: number
  theme: BoardTheme
  runningOf: (task: any) => boolean
  pendingOf: (task: any) => string
  healthOf: (task: any) => SessionHealth | null
  attentionOf: (view: TaskView) => TaskAttention
  /** Prerequisite state of a task; omitted hides the "waiting on" chip. */
  depsOf?: (task: any) => DependencyStatus
  counts: Record<string, number>
  attentionTotal: number
  attentionStale: boolean
  lastOkAt: number
  emptyKind: RailEmptyKind
  /** False until the first project fetch lands; the foot shows placeholders. */
  loaded?: boolean
  /** Saved filter views, oldest first; empty still shows the "custom" option. */
  savedViews?: SavedView[]
  /** Id of the saved view matching the current filters; '' means custom. */
  activeViewId?: string
  onApplyView?: (view: SavedView) => void
  onSaveView?: (name: string) => { ok: true } | { ok: false; error: string }
  onDeleteView?: (id: string) => void
  onQuery: (value: string) => void
  onFilter: (filter: BoardFilter) => void
  onToggleArchived: () => void
  onSelectTask: (taskId: string, projectId: string) => void
  onSelectProject: (projectId: string) => void
  onQuick: (action: QuickAction, view: TaskView, projectId: string) => void
  onPublish: () => void
  onAddProject: () => void
  onPinTask: (taskId: string, pinned: boolean) => void
  onToggleTheme: () => void
  searchRef: any
  /** Host capabilities from `GET config`; absent while loading or after failure. */
  environment?: EnvironmentInfo | null
  /** Narrow container: the rail is an overlay sheet with its own close control. */
  narrow?: boolean
  onClose?: () => void
}
