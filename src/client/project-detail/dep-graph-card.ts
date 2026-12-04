import { h } from '../ui'
import { Card, CardHead, Icon } from '../primitives'
import { buildDependencyGraph, DEP_GRAPH_LIMIT } from '../dependency-graph'
import { fill } from '../markdown'

/** Character-budget truncation for SVG labels (a pure render cannot measure text). */
function graphLabel(text: string, maxWidth: number): string {
  const value = String(text == null ? '' : text)
  let used = 0
  let out = ''
  for (const char of value) {
    const width = char.charCodeAt(0) > 0x2e7f ? 12 : 7
    if (used + width > maxWidth) return out + '…'
    used += width
    out += char
  }
  return out
}

export function DependencyGraphCard(props: {
  t: any
  projectId: string
  tasks: any[]
  onSelectTask?: (taskId: string, projectId?: string) => void
}) {
  const { t, projectId, tasks, onSelectTask } = props
  const depGraph = buildDependencyGraph(tasks)
  const depNodeById = new Map(depGraph.nodes.map((node: any) => [node.id, node]))
  const depCycleIds = new Set<string>(depGraph.cycles.reduce((all: string[], cycle: string[]) => all.concat(cycle), []))
  const depNodeStatus = (node: any) =>
    node.missing
      ? t.depGraphMissing
      : [node.done ? t.depGraphDone : t.depGraphOpen, node.archived ? t.depGraphArchived : ''].filter(Boolean).join(' · ')
  const depMissingCount = depGraph.nodes.filter((node: any) => node.missing).length
  const depSummary = fill(t.depGraphSummary, {
    layers: depGraph.layers.length,
    tasks: depGraph.shown,
    missing: depMissingCount,
    cycle: depGraph.cycles.length ? fill(t.depGraphHasCycle, { n: depGraph.cycles.length }) : t.depGraphNoCycle,
  })
  const depEdgePath = (edge: any) => {
    const from = depNodeById.get(edge.from)
    const to = depNodeById.get(edge.to)
    if (!from || !to) return ''
    const x1 = from.x + from.width
    const y1 = from.y + from.height / 2
    const x2 = to.x
    const y2 = to.y + to.height / 2
    const bend = Math.max(16, Math.abs(x2 - x1) / 2)
    return `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`
  }
  const depLegend = [
    { key: 'open', label: t.depGraphLegendOpen, mod: 'open' },
    { key: 'done', label: t.depGraphLegendDone, mod: 'done' },
    { key: 'missing', label: t.depGraphLegendMissing, mod: 'missing' },
    { key: 'cycle', label: t.depGraphLegendCycle, mod: 'cycle' },
  ]
  const depArrows = [
    { key: 'normal', mod: '' },
    { key: 'missing', mod: '--missing' },
    { key: 'cycle', mod: '--cycle' },
  ]

  const body: any[] = []
  if (depGraph.total === 0) {
    body.push(h('div', { key: 'empty', className: 'dshw-hint' }, t.depGraphEmptyTasks))
  } else if (depGraph.edges.length === 0) {
    body.push(h('div', { key: 'nodeps', className: 'dshw-hint' }, t.depGraphEmptyDeps))
  } else {
    body.push(
      h(
        'div',
        { key: 'canvas', className: 'dshwd-depgraph-scroll' },
        h(
          'svg',
          {
            className: 'dshwd-depgraph-svg',
            viewBox: '0 0 ' + depGraph.width + ' ' + depGraph.height,
            width: depGraph.width,
            height: depGraph.height,
            'aria-hidden': 'true',
            focusable: 'false',
          },
          h(
            'defs',
            null,
            depArrows.map((arrow: any) =>
              h(
                'marker',
                {
                  key: arrow.key,
                  id: 'dshwd-depgraph-arrow' + arrow.mod,
                  viewBox: '0 0 8 8',
                  refX: 7,
                  refY: 4,
                  markerWidth: 7,
                  markerHeight: 7,
                  orient: 'auto-start-reverse',
                },
                h('path', { d: 'M0 0 L8 4 L0 8 z', className: 'dshwd-depgraph-arrow' + arrow.mod }),
              ),
            ),
          ),
          h(
            'g',
            { className: 'dshwd-depgraph-edges' },
            depGraph.edges.map((edge: any, i: number) =>
              h('path', {
                key: edge.from + '>' + edge.to + ':' + i,
                className:
                  'dshwd-depgraph-edge' +
                  (edge.missing ? ' dshwd-depgraph-edge--missing' : '') +
                  (edge.cycle ? ' dshwd-depgraph-edge--cycle' : ''),
                d: depEdgePath(edge),
                markerEnd: 'url(#dshwd-depgraph-arrow' + (edge.cycle ? '--cycle' : edge.missing ? '--missing' : '') + ')',
              }),
            ),
          ),
          h(
            'g',
            { className: 'dshwd-depgraph-nodes' },
            depGraph.nodes.map((node: any) =>
              h(
                'g',
                {
                  key: node.id,
                  className:
                    'dshwd-depgraph-node' +
                    (node.done ? ' dshwd-depgraph-node--done' : '') +
                    (node.archived ? ' dshwd-depgraph-node--archived' : '') +
                    (node.missing ? ' dshwd-depgraph-node--missing' : '') +
                    (depCycleIds.has(node.id) ? ' dshwd-depgraph-node--cycle' : ''),
                  transform: 'translate(' + node.x + ' ' + node.y + ')',
                  onClick: node.missing || !onSelectTask ? undefined : () => onSelectTask(node.id, projectId),
                },
                h('title', null, node.title + (node.archived ? ' · ' + t.depGraphArchived : '')),
                h('rect', { className: 'dshwd-depgraph-rect', width: node.width, height: node.height, rx: 6 }),
                h('text', { className: 'dshwd-depgraph-label', x: 10, y: node.height / 2, dy: '0.35em' }, graphLabel(node.title, node.width - 20)),
              ),
            ),
          ),
        ),
      ),
    )
    if (depGraph.cycles.length) {
      body.push(
        h(
          'div',
          { key: 'cycles', className: 'dshwd-depgraph-warn', role: 'status' },
          h(Icon, { name: 'alert' }),
          h('span', null, fill(t.depGraphCycles, { n: depGraph.cycles.length })),
        ),
      )
    }
    body.push(
      h(
        'div',
        { key: 'layers', className: 'dshwd-depgraph-layers' },
        h('div', { className: 'dshw-block-label' }, t.depGraphLayers),
        depGraph.layers.map((layer: any) =>
          h(
            'div',
            {
              key: layer.index,
              className: 'dshwd-depgraph-layer',
              role: 'group',
              'aria-label': fill(t.depGraphLayer, { n: layer.index + 1 }),
            },
            h('div', { className: 'dshwd-depgraph-layer-title' }, fill(t.depGraphLayer, { n: layer.index + 1 })),
            h(
              'div',
              { className: 'dshwd-depgraph-layer-items' },
              layer.nodeIds.map((id: string) => {
                const node = depNodeById.get(id)
                if (!node) return null
                const status = depNodeStatus(node)
                const itemClass =
                  'dshwd-depgraph-item' +
                  (node.done ? ' dshwd-depgraph-item--done' : '') +
                  (node.archived ? ' dshwd-depgraph-item--archived' : '') +
                  (node.missing ? ' dshwd-depgraph-item--missing' : '') +
                  (depCycleIds.has(id) ? ' dshwd-depgraph-item--cycle' : '')
                if (node.missing) {
                  return h(
                    'span',
                    { key: id, className: itemClass },
                    h('span', { className: 'dshwd-depgraph-item-title' }, node.title),
                    h('span', { className: 'dshwd-depgraph-item-status' }, status),
                  )
                }
                return h(
                  'button',
                  {
                    key: id,
                    type: 'button',
                    className: itemClass,
                    title: node.title,
                    'aria-label': fill(t.depGraphJump, { title: node.title }) + ' · ' + status,
                    onClick: onSelectTask ? () => onSelectTask(id, projectId) : undefined,
                  },
                  h('span', { className: 'dshwd-depgraph-item-title' }, node.title),
                  h('span', { className: 'dshwd-depgraph-item-status' }, status),
                )
              }),
            ),
          ),
        ),
      ),
    )
  }
  if (depGraph.truncated) {
    body.push(h('div', { key: 'truncated', className: 'dshw-hint' }, fill(t.depGraphTruncated, { n: DEP_GRAPH_LIMIT })))
  }

  return h(
    Card,
    { className: 'dshwd-depgraph-card' },
    h(CardHead, {
      icon: 'grid',
      title: t.depGraphTitle,
      right: h(
        'div',
        { className: 'dshwd-depgraph-legend', role: 'group', 'aria-label': t.depGraphTitle },
        depLegend.map((item: any) =>
          h(
            'span',
            { key: item.key, className: 'dshwd-depgraph-legend-item' },
            h('i', { className: 'dshwd-depgraph-swatch dshwd-depgraph-swatch--' + item.mod, 'aria-hidden': 'true' }),
            item.label,
          ),
        ),
      ),
    }),
    h('div', { className: 'dshw-hint', style: { marginBottom: '8px' } }, t.depGraphHint + ' · ' + depSummary),
    body,
  )
}
