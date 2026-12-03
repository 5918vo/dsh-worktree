import { React, h } from '../ui'
import type { WorktreeTask } from '../../models'
import { isWorkTiming } from '../../task-timer'
import { workTotalText } from '../work-format'

/** How often a running clock re-renders its total; the value is local, no request. */
const WORK_TICK_MS = 30 * 1000

/**
 * The manual work clock: accumulated total, a timing badge, and (when editable)
 * a start/stop button.
 */
export function TaskWorkRow(props: {
  t: any
  task: WorktreeTask
  busy?: boolean
  onTimer?: (action: 'start' | 'stop') => Promise<void>
}) {
  const { t, task } = props
  const timing = isWorkTiming(task)
  const [, bump] = React.useState(0)
  React.useEffect(() => {
    if (!timing) return undefined
    const id = setInterval(() => bump((n: number) => n + 1), WORK_TICK_MS)
    return () => clearInterval(id)
  }, [timing, task.id])
  const onTimer = props.onTimer
  const total = workTotalText(t, task)
  return h(
    'div',
    { className: 'dshwd-meta-row' },
    h('div', { className: 'dshwd-meta-label' }, t.taskWork),
    h(
      'div',
      { className: 'dshwd-meta-value' },
      h(
        'div',
        { className: 'dshwd-meta-chips' },
        h('span', { className: 'dshwd-mono', title: t.taskWorkHint }, total),
        timing ? h('span', { className: 'dshwd-chip dshwd-accent', role: 'status' }, t.taskWorkTiming) : null,
        onTimer
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshwd-btn dshwd-btn-ghost dshwd-btn-mini',
                disabled: !!props.busy,
                'aria-label': (timing ? t.taskWorkStop : t.taskWorkStart) + ' · ' + task.title,
                title: t.taskWorkHint,
                onClick: () => {
                  void onTimer(timing ? 'stop' : 'start').catch(() => {})
                },
              },
              timing ? t.taskWorkStop : t.taskWorkStart,
            )
          : null,
      ),
    ),
  )
}
