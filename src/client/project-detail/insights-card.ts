import { h } from '../ui'
import { Card, CardHead, Stat } from '../primitives'
import { buildProjectInsights } from '../project-insights'
import { fill } from '../markdown'

export function ProjectInsightsCard(props: { t: any; tasks: any[] }) {
  const { t, tasks } = props
  const insights = buildProjectInsights(tasks, Date.now())
  const maxDaily = insights.daily.reduce((max: number, day: any) => Math.max(max, day.created, day.merged), 0)
  const barHeight = (count: number) => (maxDaily > 0 ? Math.round((count / maxDaily) * 100) + '%' : '0%')

  return h(
    Card,
    null,
    h(CardHead, { icon: 'grid', title: t.projectInsights }),
    h(
      'div',
      { className: 'dshw-stats' },
      h(Stat, {
        label: t.insightsCycle,
        icon: 'clock',
        tone: 'brand',
        value: insights.cycleAverageDays == null ? t.insightsNoData : fill(t.insightsCycleValue, { n: insights.cycleAverageDays.toFixed(1) }),
      }),
      h(Stat, { label: t.insightsMerged7, icon: 'branch', tone: 'success', value: insights.mergedLast7 }),
      h(Stat, {
        label: t.insightsAcceptance,
        icon: 'check',
        tone: 'brand',
        value: insights.acceptancePercent == null ? t.insightsNoData : fill(t.insightsAcceptanceValue, { n: insights.acceptancePercent }),
      }),
      h(Stat, {
        label: t.insightsOldest,
        icon: 'clock',
        tone: 'warn',
        value: insights.oldestOpenDays == null ? t.insightsNoData : fill(t.insightsOldestValue, { n: insights.oldestOpenDays }),
      }),
    ),
    insights.cycleMedianDays == null
      ? null
      : h('div', { className: 'dshw-hint' }, fill(t.insightsCycleMedian, { n: insights.cycleMedianDays.toFixed(1) })),
    h(
      'div',
      { className: 'dshw-hint' },
      insights.open === 0
        ? t.insightsWorkloadEmpty
        : fill(t.insightsWorkload, { open: insights.open, estimated: insights.estimatedOpen, points: insights.openEstimatePoints }),
    ),
    insights.total === 0
      ? h('div', { className: 'dshw-hint' }, t.insightsEmpty)
      : h(
          'div',
          { className: 'dshwd-insights' },
          h('div', { className: 'dshw-block-label' }, t.insightsDaily),
          h(
            'div',
            { className: 'dshwd-insights-days', role: 'group', 'aria-label': t.insightsDaily },
            insights.daily.map((day: any) => {
              const date = new Date(day.start)
              const dateLabel = date.getMonth() + 1 + '/' + date.getDate()
              const tip = fill(t.insightsDailyTip, { date: dateLabel, created: day.created, merged: day.merged })
              return h(
                'div',
                { key: day.offset, className: 'dshwd-insights-day', role: 'img', title: tip, 'aria-label': tip },
                h(
                  'div',
                  { className: 'dshwd-insights-day-bars', 'aria-hidden': 'true' },
                  h('span', { className: 'dshwd-insights-bar dshwd-insights-bar--created', style: { height: barHeight(day.created) } }),
                  h('span', { className: 'dshwd-insights-bar dshwd-insights-bar--merged', style: { height: barHeight(day.merged) } }),
                ),
                h('span', { className: 'dshwd-insights-day-label dshw-mono' }, dateLabel),
              )
            }),
          ),
          h(
            'div',
            { className: 'dshwd-insights-legend' },
            h('span', null, h('i', { className: 'dshwd-insights-swatch dshwd-insights-swatch--created', 'aria-hidden': 'true' }), t.insightsCreated),
            h('span', null, h('i', { className: 'dshwd-insights-swatch dshwd-insights-swatch--merged', 'aria-hidden': 'true' }), t.insightsMerged),
          ),
        ),
  )
}
