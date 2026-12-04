/**
 * Data & subscription hooks for the workbench board:
 * - project/task polling with exponential backoff and focus refresh
 * - uiSession running/pending status subscription
 * - auto-binding tool-published tasks to remote sessions
 * - live session timeline, per-task diff, and merge-preview polling
 */

import { React } from '../ui'
import { api, appCtx, getBoardToken, getJson, post, bindSession } from '../context'
import { visibleProjectViews } from '../board-data'
import { createPreviewController, previewAppliesTo, shouldPollPreview } from '../merge-preview'
import { buildHistoryEntries } from '../timeline'
import { branchHeadSha } from '../model'
import { parseTurnEndHealth, type SessionHealth } from '../task-attention'
import { findPublishedTask, type PublishCheckInfo } from '../publish-state'
import type { ProjectView, TaskDiff, TaskView, WorktreeTask } from '../../models'

/** Board poll cadence. 4s re-fetched the whole project list far too often; */
/** actions refresh explicitly, so a slower background tick loses nothing. */
const POLL_MS = 10_000

/** How often each bound session reports how its last turn ended. */
const HEALTH_MS = 12_000

export interface UseBoardDataArgs {
  t: Record<string, any>
  showArchived: boolean
  selectedTaskId: string
  selectedProjectId: string
  setSelectedTaskId: (updater: string | ((prev: string) => string)) => void
  setSelectedProjectId: (updater: string | ((prev: string) => string)) => void
}

export function useBoardData(args: UseBoardDataArgs) {
  const { t, showArchived, selectedTaskId, selectedProjectId, setSelectedTaskId, setSelectedProjectId } = args
  const [views, setViews] = React.useState([] as ProjectView[])
  const [loaded, setLoaded] = React.useState(false)
  const [err, setErr] = React.useState('')
  const [sessionMap, setSessionMap] = React.useState({} as Record<string, boolean>)
  const [pendingMap, setPendingMap] = React.useState({} as Record<string, string>)
  const [healthMap, setHealthMap] = React.useState({} as Record<string, SessionHealth>)
  const [lastOkAt, setLastOkAt] = React.useState(0)
  const [entries, setEntries] = React.useState([] as any[])
  const [entriesReady, setEntriesReady] = React.useState(false)
  const [live, setLive] = React.useState(null as { sessionId: string; values: any } | null)
  const [diff, setDiff] = React.useState(null as TaskDiff | null)
  const [diffLoading, setDiffLoading] = React.useState(false)
  const [diffError, setDiffError] = React.useState('')
  const [diffTick, setDiffTick] = React.useState(0)
  const [previewState, setPreviewState] = React.useState({ phase: 'idle' } as any)

  const refreshSeq = React.useRef(0)
  const refreshInFlight = React.useRef(false)
  const failures = React.useRef(0)
  const online = React.useRef(true)
  const bindingRef = React.useRef(new Set<string>())
  const healthRef = React.useRef({} as Record<string, SessionHealth>)
  const previewRef = React.useRef(null as any)
  const remotes = appCtx && appCtx.remote
  const remotesRef = React.useRef(remotes)
  remotesRef.current = remotes

  const selectedTask: TaskView | null = views.flatMap((v: ProjectView) => v.tasks).find((v: TaskView) => v.task.id === selectedTaskId) || null
  const selectedProject: ProjectView | null = views.find((v: ProjectView) => v.project.id === selectedProjectId) || null
  const projectOfTask: ProjectView | null = selectedTask
    ? views.find((v: ProjectView) => v.tasks.some((x: TaskView) => x.task.id === selectedTask.task.id)) || selectedProject
    : selectedProject

  const refresh = React.useCallback(async (_manual?: boolean) => {
    // One poll at a time: focus, visibility and the timer all call refresh and
    // used to stack identical requests. A skipped call is fine — the running
    // one lands its own result.
    if (refreshInFlight.current) return
    refreshInFlight.current = true
    const seq = ++refreshSeq.current
    try {
      const d: any = await getJson('projects?includeArchived=1')
      if (seq !== refreshSeq.current) return
      const list: ProjectView[] = d.projects || []
      setViews(list)
      failures.current = 0
      online.current = true
      setErr('')
      setLastOkAt(Date.now())
      setLoaded(true)
      // Keep archived tasks selected too: the board fetches them all, and the
      // "show archived" toggle must be able to open one without the next poll
      // dropping the selection.
      setSelectedTaskId((prev: string) => prev && list.some((v) => v.tasks.some((x) => x.task.id === prev)) ? prev : '')
      setSelectedProjectId((prev: string) => {
        if (prev && list.some((v) => v.project.id === prev)) return prev
        return list.length ? list[0].project.id : ''
      })
    } catch (e: any) {
      if (seq !== refreshSeq.current) return
      failures.current += 1
      online.current = false
      setErr(String((e && e.message) || t.loadFailed))
      setLoaded(true)
    } finally {
      refreshInFlight.current = false
    }
  }, [])

  // Subscribe to Server-Sent Events (SSE) for instant cross-window updates.
  // While SSE is live, relax fallback polling to 15s (still catches external
  // CLI git changes while cutting idle poll traffic by ~4x).
  const sseLive = React.useRef(false)
  React.useEffect(() => {
    if (typeof EventSource === 'undefined') return undefined
    let closed = false
    let es: EventSource | null = null
    void getBoardToken().then((token) => {
      if (closed || !token) return
      try {
        es = new EventSource(api('events?token=' + encodeURIComponent(token)))
        es.onopen = () => { sseLive.current = true }
        es.onerror = () => { sseLive.current = false }
        es.addEventListener('changed', () => {
          if (!document.hidden) void refresh()
        })
      } catch {
        sseLive.current = false
      }
    }).catch(() => {})
    return () => {
      closed = true
      sseLive.current = false
      if (es) es.close()
    }
  }, [refresh])

  // Background polling with exponential backoff on network errors.
  React.useEffect(() => {
    let cancelled = false
    let timer: any = null
    const tick = async () => {
      if (cancelled) return
      if (!document.hidden) await refresh()
      if (cancelled) return
      const baseDelay = sseLive.current ? Math.max(POLL_MS, 15000) : POLL_MS
      const delay = failures.current ? Math.min(30000, POLL_MS * Math.pow(2, Math.min(failures.current, 3))) : baseDelay
      timer = window.setTimeout(tick, delay)
    }
    void tick()
    return () => { cancelled = true; if (timer) clearTimeout(timer) }
  }, [refresh])

  React.useEffect(() => {
    const onShow = () => { if (!document.hidden) void refresh() }
    window.addEventListener('focus', onShow)
    document.addEventListener('visibilitychange', onShow)
    return () => {
      window.removeEventListener('focus', onShow)
      document.removeEventListener('visibilitychange', onShow)
    }
  }, [refresh])

  // First paint selects the first visible task so the three-zone layout is immediately populated.
  const initialSelect = React.useRef(false)
  React.useEffect(() => {
    if (initialSelect.current || !loaded) return
    initialSelect.current = true
    if (!selectedTaskId) {
      const visible = visibleProjectViews(views, showArchived)
      const project = selectedProjectId ? visible.find((v) => v.project.id === selectedProjectId) : null
      const first = project && project.tasks.length ? project : visible.find((v) => v.tasks.length)
      if (first) {
        setSelectedTaskId(first.tasks[0].task.id)
        setSelectedProjectId(first.project.id)
      }
    }
  }, [loaded, views, selectedTaskId, selectedProjectId, showArchived])

  // Subscribe to host session running / pending-interaction state.
  React.useEffect(() => {
    try {
      const svc = appCtx && appCtx.get ? appCtx.get('uiSession') : null
      if (!svc || !svc.sessionStatus) return
      const apply = () => {
        const snap = svc.sessionStatus.getSnapshot()
        const running: Record<string, boolean> = {}
        const pending: Record<string, string> = {}
        for (const [id, st] of snap) {
          running[id] = !!(st && st.running)
          const kind = st && st.pendingInteraction && st.pendingInteraction.kind
          if (kind) pending[id] = kind
        }
        setSessionMap(running)
        setPendingMap(pending)
      }
      apply()
      const off = svc.sessionStatus.subscribe(apply)
      return () => { try { off() } catch { /* noop */ } }
    } catch { /* uiSession unavailable */ }
  }, [])

  const runningOf = (task: WorktreeTask | null | undefined) => task && task.sessionId ? !!sessionMap[task.sessionId] : false

  // Session health: one tiny follow() per bound session reports how its last
  // turn ended. uiSession only says running/stopped, so without this a session
  // that crashed or was interrupted keeps looking like it is still working.
  const healthIds = React.useMemo(() => {
    const out: string[] = []
    for (const view of views) {
      for (const tv of view.tasks) {
        const id = tv.task.sessionId ? String(tv.task.sessionId) : ''
        if (id && out.indexOf(id) < 0) out.push(id)
      }
    }
    return out
  }, [views])
  const healthKey = healthIds.join(',')

  React.useEffect(() => {
    const remote: any = remotesRef.current
    const ids = healthKey ? healthKey.split(',') : []
    if (!ids.length || !remote || !remote.session) {
      healthRef.current = {}
      setHealthMap({})
      return
    }
    let cancelled = false
    let pulling = false
    const pullOne = async (id: string, next: Record<string, SessionHealth>) => {
      const keep = () => {
        const previous = healthRef.current[id]
        if (previous) next[id] = previous
      }
      const stream: any = await Promise.race([
        remote.session.follow({ address: { kind: 'session', sessionId: id }, maxMessages: 1 }),
        new Promise((resolve) => setTimeout(() => resolve(null), 2000)),
      ])
      // A timeout or an unreadable stream is "unknown", not "healthy".
      if (!stream) { keep(); return }
      const iterator = typeof stream[Symbol.asyncIterator] === 'function' ? stream[Symbol.asyncIterator]() : null
      if (!iterator) { keep(); return }
      let frame: any = null
      try {
        const first: any = await Promise.race([iterator.next(), new Promise((resolve) => setTimeout(() => resolve(null), 2000))])
        frame = first && first.done !== true ? first.value : null
      } finally {
        if (typeof iterator.return === 'function') { try { await iterator.return() } catch { /* closed */ } }
      }
      if (!frame) { keep(); return }
      // Session events carry their payload under `data`; the reason lives at
      // `turn/end.data.reason`. Reading `event.reason` silently loses it.
      const health = parseTurnEndHealth(frame && frame.records)
      if (health) next[id] = health
    }
    const pull = async () => {
      if (cancelled || pulling) return
      pulling = true
      const next: Record<string, SessionHealth> = {}
      try {
        await Promise.all(ids.map(async (id: string) => {
          try {
            await pullOne(id, next)
          } catch {
            // A failed follow() says nothing about the session: keep the last
            // known health instead of dropping the alert for one tick.
            const previous = healthRef.current[id]
            if (previous) next[id] = previous
          }
        }))
      } finally {
        pulling = false
      }
      if (!cancelled) {
        healthRef.current = next
        setHealthMap(next)
      }
    }
    void pull()
    const timer = setInterval(() => { if (!document.hidden) void pull() }, HEALTH_MS)
    return () => { cancelled = true; clearInterval(timer) }
  }, [healthKey])

  // Auto-bind tasks published by tools (start requested, no session yet).
  React.useEffect(() => {
    const remote: any = remotesRef.current
    if (!remote || !remote.session) return
    for (const view of views) {
      for (const tv of view.tasks) {
        const task = tv.task
        if (task.archivedAt || task.sessionId || task.startOnBind === false || tv.snapshot.status === 'cleaned') continue
        if (bindingRef.current.has(task.id)) continue
        bindingRef.current.add(task.id)
        bindSession(remote, task, view.project.name)
          .then(() => { void refresh() })
          .catch((error: any) => {
            // A 4xx conflict means another window owns the binding (or a stale
            // lease exists): refresh so the board shows the winner, but do not
            // retry immediately or the two windows would ping-pong.
            const code = String((error && error.code) || '')
            const conflict =
              code === 'lease-held' ||
              code === 'task-bound' ||
              code === 'session-taken' ||
              code === 'lease-lost' ||
              code === 'agent-unknown'
            if (conflict) {
              window.setTimeout(() => bindingRef.current.delete(task.id), 5_000)
              void refresh()
              return
            }
            bindingRef.current.delete(task.id)
            setErr(String((error && error.message) || error))
          })
      }
    }
  }, [views, refresh])

  // Live session timeline polling.
  const sessionId = selectedTask && selectedTask.task.sessionId ? String(selectedTask.task.sessionId) : ''
  React.useEffect(() => {
    const remote: any = remotesRef.current
    if (!sessionId || !remote || !remote.session) { setEntries([]); setEntriesReady(true); return }
    let cancelled = false
    setEntriesReady(false)
    let pulling = false
    const pull = async () => {
      if (!online.current) { setEntriesReady(true); return }
      // A slow follow() can outlive the interval; never stack two streams.
      if (pulling) return
      pulling = true
      try {
        const stream: any = await Promise.race([
          remote.session.follow({ address: { kind: 'session', sessionId }, maxMessages: 24 }),
          new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
        ])
        if (!stream) { setEntriesReady(true); return }
        const iterator = stream && typeof stream[Symbol.asyncIterator] === 'function' ? stream[Symbol.asyncIterator]() : null
        if (!iterator) { setEntriesReady(true); return }
        let frame: any = null
        try {
          const first: any = await Promise.race([iterator.next(), new Promise((r) => setTimeout(() => r(null), 2500))])
          frame = first && first.done !== true ? first.value : null
        } finally {
          if (typeof iterator.return === 'function') { try { await iterator.return() } catch { /* closed */ } }
        }
        if (cancelled) return
        if (!frame || !Array.isArray(frame.records)) { setEntriesReady(true); return }
        setEntries(buildHistoryEntries(frame.records, 240, t, selectedTask ? selectedTask.task.worktreePath : ''))
        setEntriesReady(true)
      } catch {
        /* keep last readable timeline, but never leave the loading state on */
        if (!cancelled) setEntriesReady(true)
      } finally {
        pulling = false
      }
    }
    void pull()
    const timer = setInterval(() => { if (!document.hidden) void pull() }, 4000)
    return () => { cancelled = true; clearInterval(timer) }
  }, [sessionId, selectedTask && selectedTask.task.id])

  // Live session projections (model, cwd, pressure, tokens, stats, todos,
  // turn outline) for the selected task. Timeline polling above stays the
  // single follow() stream; this is a separate cheap projections call.
  const liveSessionId = sessionId
  React.useEffect(() => {
    const remote: any = remotesRef.current
    setLive(null)
    if (!liveSessionId || !remote || !remote.session || typeof remote.session.projections !== 'function') return
    let cancelled = false
    let pulling = false
    const pull = async () => {
      if (!online.current || pulling) return
      pulling = true
      try {
        const r: any = await remote.session.projections({ sessionId: liveSessionId })
        // A failed pull keeps the previous snapshot: dropping it would blank
        // the panel on every blip.
        if (!cancelled && r && r.ok && r.value && r.value.values) {
          setLive({ sessionId: liveSessionId, values: r.value.values })
        }
      } catch {
        /* keep last */
      } finally {
        pulling = false
      }
    }
    void pull()
    const timer = setInterval(() => { if (!document.hidden) void pull() }, 4000)
    return () => { cancelled = true; clearInterval(timer) }
  }, [liveSessionId])
  const liveValues = live && live.sessionId === liveSessionId ? live.values : null

  // Diff is versioned by HEAD and dirtyCount, so both commits and uncommitted
  // edits invalidate the fetched patch.
  const headSha = selectedTask ? branchHeadSha(selectedTask.task, selectedTask.snapshot) : ''
  const dirtyCount = selectedTask && selectedTask.snapshot.worktree ? Number(selectedTask.snapshot.worktree.dirtyCount) || 0 : 0
  React.useEffect(() => {
    if (!selectedTask) { setDiff(null); setDiffError(''); setDiffLoading(false); return }
    let cancelled = false
    setDiff(null)
    setDiffLoading(true)
    setDiffError('')
    getJson('task/diff?id=' + encodeURIComponent(selectedTask.task.id))
      .then((d: any) => {
        if (cancelled) return
        setDiff(d && d.diff ? d.diff : null)
        setDiffLoading(false)
      })
      .catch((e: any) => {
        if (cancelled) return
        setDiffError(String((e && e.message) || t.loadFailed))
        setDiffLoading(false)
      })
    return () => { cancelled = true }
  }, [selectedTask && selectedTask.task.id, headSha, dirtyCount, diffTick])

  // Merge preflight for the inspector. Poll only while the task can still move.
  React.useEffect(() => {
    previewRef.current = null
    if (!selectedTask) { setPreviewState({ phase: 'idle' }); return }
    const snap = selectedTask.snapshot
    // Cleared/merged tasks drop the review-time preflight, except a merged task
    // with post-merge commits: its "merge again" action needs a fresh preview.
    if (!previewAppliesTo(snap.status, snap.postMergeAhead)) { setPreviewState({ phase: 'idle' }); return }
    const controller = createPreviewController({
      taskId: selectedTask.task.id,
      request: (force: boolean) => post('task/merge-preview', { id: selectedTask.task.id, force }).then((r: any) => (r && r.preview) || null),
    })
    const off = controller.subscribe((state: any) => {
      previewRef.current = state
      setPreviewState(state)
    })
    if (shouldPollPreview({
      status: snap.status,
      branchExists: snap.branchExists,
      ahead: snap.worktree.ahead,
      postMergeAhead: snap.postMergeAhead,
      repoBusy: false,
    })) void controller.load()
    return () => { try { off() } catch { /* noop */ }; controller.dispose() }
  }, [
    selectedTask && selectedTask.task.id,
    selectedTask && selectedTask.snapshot.status,
    selectedTask && selectedTask.snapshot.branchExists,
    selectedTask && selectedTask.snapshot.worktree.ahead,
    selectedTask && selectedTask.snapshot.postMergeAhead,
  ])

  const checkPublished = async (info: PublishCheckInfo): Promise<TaskView | undefined> => {
    try {
      const d: any = await getJson('projects?includeArchived=1')
      const list: ProjectView[] = d.projects || []
      setViews(list)
      // Never guess from "newest task in the last 10 minutes": a concurrent
      // publish would select the wrong row. The caller names project + branch
      // (or title) and we only look there.
      const pv = info && info.projectId ? list.find((v) => v.project.id === info.projectId) : null
      if (!pv) return undefined
      const task = findPublishedTask(pv.tasks.map((tv) => tv.task), info)
      if (!task) return undefined
      const found = pv.tasks.find((tv) => tv.task.id === task.id)
      if (!found) return undefined
      setSelectedTaskId(found.task.id)
      setSelectedProjectId(found.task.projectId || pv.project.id)
      return found
    } catch {
      return undefined
    }
  }

  return {
    views,
    setViews,
    loaded,
    err,
    remotes,
    sessionMap,
    pendingMap,
    healthMap,
    lastOkAt,
    entries,
    entriesReady,
    live: liveValues,
    sessionId,
    diff,
    diffLoading,
    diffError,
    headSha,
    retryDiff: () => setDiffTick((n: number) => n + 1),
    previewState,
    previewRef,
    selectedTask,
    selectedProject,
    projectOfTask,
    runningOf,
    refresh,
    checkPublished,
  }
}
