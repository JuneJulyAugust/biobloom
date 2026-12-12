import { useId } from 'react'
import type { DiagramArrow, DiagramSpec, LabStepDiagramState } from '@/lib/review/content-schema'
import { diagramLayers } from '@/lib/review/diagram-layout'

const ARROW_STYLE_LABELS: Record<NonNullable<DiagramArrow['style']>, string> = {
  solid: 'leads to',
  dashed: 'parallel or indirect',
  inhibit: 'inhibits',
  broken: 'does not happen',
}

function Connector({ arrow }: { arrow: DiagramArrow }) {
  const id = useId()
  const style = arrow.style ?? 'solid'
  const both = arrow.direction === 'bidirectional'
  const title = both ? 'in both directions' : ARROW_STYLE_LABELS[style]
  return (
    <span className="reviewDiagramEdgeGlyph" title={title} aria-label={title} role="img">
      <svg width="44" height="20" viewBox="0 0 44 20" aria-hidden="true">
        <defs>
          <marker id={id} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            {style === 'inhibit'
              ? <path d="M6 0 V8" stroke="currentColor" strokeWidth="2.5" />
              : <path d="M0 0 L8 4 L0 8 Z" fill="currentColor" />}
          </marker>
        </defs>
        <g data-style={style}>
          <path d="M5 10 H38" stroke="currentColor" strokeWidth="2.6"
            strokeDasharray={style === 'dashed' || style === 'broken' ? '5 4' : undefined}
            markerEnd={`url(#${id})`} markerStart={both ? `url(#${id})` : undefined} />
          {style === 'broken' && <path d="M15 4 L27 16 M15 16 L27 4" stroke="currentColor" strokeWidth="3" />}
        </g>
      </svg>
    </span>
  )
}

export function ReviewDiagram({ spec, state, focusRegionId, compact = false }: {
  spec: DiagramSpec
  state?: LabStepDiagramState
  focusRegionId?: string
  compact?: boolean
}) {
  const hidden = new Set(state?.hideLabels ?? [])
  const highlighted = new Set([...(state?.highlightRegions ?? []), ...(focusRegionId ? [focusRegionId] : [])])
  const dimmed = new Set(state?.dimRegions ?? [])
  const byId = new Map(spec.regions.map(region => [region.id, region]))
  const regionLabel = (id: string) => hidden.has(id) ? '?' : byId.get(id)!.label
  const comparison = spec.kind === 'compare'
  const order = comparison ? [...byId.keys()] : diagramLayers(spec).layers.flat()
  return (
    <figure className="reviewDiagram" data-compact={compact} aria-label={hidden.size ? spec.title : spec.altText}>
      <figcaption>
        <strong>{spec.title}</strong>
        {!hidden.size && <span>{spec.caption}</span>}
      </figcaption>
      <ul className={comparison ? 'reviewCompareGrid' : 'reviewPathways'} data-count={order.length}>
        {order.map(id => {
          const region = byId.get(id)!
          const edges = spec.arrows.filter(arrow => arrow.from === id)
          const focus = highlighted.has(id) ? 'focus' : dimmed.has(id) || highlighted.size ? 'dim' : 'normal'
          return (
            <li className="reviewPath" key={id}>
              <div className="reviewRegion" data-tone={region.tone} data-state={focus}>
                {region.badge && !hidden.has(id) && <span className="reviewRegionBadge">{region.badge}</span>}
                <strong>{regionLabel(id)}</strong>
                {region.sublabel && !hidden.has(id) && <span>{region.sublabel}</span>}
                {region.items?.length && !hidden.has(id) ? (
                  <ul>{region.items.map(item => <li key={item}>{item}</li>)}</ul>
                ) : null}
              </div>
              {edges.length > 0 && <ul className="reviewConnections">
                {edges.map(arrow => (
                  <li key={arrow.id} data-tone={arrow.tone ?? 'neutral'} data-style={arrow.style ?? 'solid'}>
                    <Connector arrow={arrow} />
                    <span>
                      {hidden.has(arrow.id) ? '?' : arrow.label}
                      <strong>{regionLabel(arrow.to)}</strong>
                    </span>
                  </li>
                ))}
              </ul>}
            </li>
          )
        })}
      </ul>
      {!compact && !hidden.size && spec.annotations?.length ? (
        <ul className="reviewDiagramNotes">
          {spec.annotations.map((note) => (
            <li key={note.id} data-tone={note.tone ?? 'neutral'}>
              {note.regionId && <strong>{regionLabel(note.regionId)}: </strong>}
              {note.text}
            </li>
          ))}
        </ul>
      ) : null}
    </figure>
  )
}
