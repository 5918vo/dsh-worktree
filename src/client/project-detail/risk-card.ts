import { h } from '../ui'
import { Card, CardHead } from '../primitives'
import { buildProjectRisk } from '../project-risk'
import { fill } from '../markdown'

export function RiskRadarCard(props: {
  t: any
  tasks: any[]
  onSelectTask?: (taskId: string) => void
}) {
  const { t, tasks, onSelectTask } = props
  const risk = buildProjectRisk(tasks, Date.now())

  const riskReasonLabel = (reason: any): string => {
    switch (reason && reason.code) {
      case 'broken':
        return t.riskReasonBroken
      case 'overdue':
        return fill(t.riskReasonOverdue, { n: reason.n })
      case 'due-soon':
        return t.riskReasonDueSoon
      case 'stalled':
        return fill(t.riskReasonStalled, { n: reason.n })
      case 'blocked':
        return fill(t.riskReasonBlocked, { n: reason.n })
      case 'criteria':
        return fill(t.riskReasonCriteria, { n: reason.n })
      default:
        return ''
    }
  }

  const riskStat = (key: string, label: string, value: number, tone: string) =>
    h(
      'div',
      { key, className: 'dshwd-risk-stat dshwd-risk-stat--' + tone },
      h('span', { className: 'dshwd-risk-stat-num' }, value),
      h('span', { className: 'dshwd-risk-stat-label' }, label),
    )

  return h(
    Card,
    null,
    h(CardHead, { icon: 'alert', title: t.riskRadar }),
    h('div', { className: 'dshw-hint' }, t.riskRadarHint),
    risk.open === 0
      ? h('div', { className: 'dshw-hint' }, t.riskEmptyOpen)
      : [
          h(
            'div',
            { key: 'stats', className: 'dshwd-risk-stats' },
            riskStat('high', t.riskHigh, risk.high, 'err'),
            riskStat('medium', t.riskMedium, risk.medium, 'warn'),
            riskStat('low', t.riskLow, risk.low, 'ok'),
          ),
          risk.high + risk.medium + risk.low === 0
            ? h('div', { key: 'clear', className: 'dshw-hint' }, t.riskEmptyClear)
            : h(
                'div',
                { key: 'list', className: 'dshwd-risk-list', role: 'group', 'aria-label': t.riskRadar },
                risk.top.map((item: any) => {
                  const reasons = item.reasons.map(riskReasonLabel).filter(Boolean)
                  const label = fill(t.riskItemLabel, { title: item.title, score: item.score, reasons: reasons.join(' · ') })
                  return h(
                    'button',
                    {
                      key: item.taskId,
                      type: 'button',
                      className: 'dshwd-risk-item',
                      'aria-label': label,
                      onClick: () => {
                        if (onSelectTask) onSelectTask(item.taskId)
                      },
                    },
                    h('span', { className: 'dshwd-risk-item-title' }, item.title),
                    h('span', { className: 'dshwd-risk-score dshwd-risk-score--' + item.level, 'aria-hidden': 'true' }, item.score),
                    h(
                      'span',
                      { className: 'dshwd-risk-reasons' },
                      reasons.map((reason: string, index: number) => h('span', { key: index, className: 'dshwd-risk-chip' }, reason)),
                    ),
                  )
                }),
              ),
        ],
  )
}
