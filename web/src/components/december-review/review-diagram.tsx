import type { DiagramArrow, DiagramSpec, LabStepDiagramState } from '@/lib/review/content-schema'
import { edgeGeometry, layoutDiagram } from '@/lib/review/diagram-layout'

const ARROW_STYLE_LABELS: Record<NonNullable<DiagramArrow['style']>, string> = {
  solid: 'leads to',
  dashed: 'parallel or indirect',
  inhibit: 'inhibits',
  broken: 'does not happen',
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
  const regionLabel = (id: string) => hidden.has(id) ? '?' : spec.regions.find((region) => region.id === id)?.label ?? id

  return (
    <figure className="reviewDiagram" data-compact={compact} aria-label={hidden.size ? spec.title : spec.altText}>
      <figcaption>
        <strong>{spec.title}</strong>
        {!compact && <span>{spec.caption}</span>}
      </figcaption>
      {spec.kind === 'compare' ? (
        <CompareRegions spec={spec} hidden={hidden} highlighted={highlighted} dimmed={dimmed} />
      ) : (
        <GraphCanvas spec={spec} hidden={hidden} highlighted={highlighted} dimmed={dimmed} />
      )}
      {spec.arrows.length > 0 && (
        <ol className="reviewDiagramLegend">
          {spec.arrows.map((arrow, index) => (
            <li key={arrow.id} data-style={arrow.style ?? 'solid'} data-tone={arrow.tone ?? 'neutral'}>
              <span className="reviewDiagramEdgeNumber">{index + 1}</span>
              <span>
                <strong>{regionLabel(arrow.from)}</strong>
                <span className="reviewDiagramEdgeGlyph" title={ARROW_STYLE_LABELS[arrow.style ?? 'solid']}>
                  {arrow.style === 'inhibit' ? ' ⊣ ' : arrow.style === 'broken' ? ' ⇸ ' : arrow.direction === 'bidirectional' ? ' ⇄ ' : ' → '}
                </span>
                <strong>{regionLabel(arrow.to)}</strong>
                {': '}
                {hidden.has(arrow.id) ? '?' : arrow.label}
              </span>
            </li>
          ))}
        </ol>
      )}
      {!compact && spec.annotations?.length ? (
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

function regionState(id: string, highlighted: Set<string>, dimmed: Set<string>) {
  if (highlighted.has(id)) return 'focus'
  if (dimmed.has(id) || highlighted.size > 0) return 'dim'
  return 'normal'
}

function RegionBody({ region, hidden }: { region: DiagramSpec['regions'][number]; hidden: Set<string> }) {
  const isHidden = hidden.has(region.id)
  return (
    <>
      {region.badge && !isHidden && <span className="reviewRegionBadge">{region.badge}</span>}
      <strong>{isHidden ? '?' : region.label}</strong>
      {region.sublabel && !isHidden && <span className="reviewRegionSublabel">{region.sublabel}</span>}
      {region.items?.length && !isHidden ? (
        <ul>{region.items.map((item) => <li key={item}>{item}</li>)}</ul>
      ) : null}
    </>
  )
}

function CompareRegions({ spec, hidden, highlighted, dimmed }: {
  spec: DiagramSpec
  hidden: Set<string>
  highlighted: Set<string>
  dimmed: Set<string>
}) {
  return (
    <div className="reviewCompareGrid" style={{ gridTemplateColumns: `repeat(${Math.min(spec.regions.length, 3)}, minmax(0, 1fr))` }}>
      {spec.regions.map((region) => (
        <div className="reviewRegion" data-tone={region.tone} data-state={regionState(region.id, highlighted, dimmed)} key={region.id}>
          <RegionBody region={region} hidden={hidden} />
        </div>
      ))}
    </div>
  )
}

function GraphCanvas({ spec, hidden, highlighted, dimmed }: {
  spec: DiagramSpec
  hidden: Set<string>
  highlighted: Set<string>
  dimmed: Set<string>
}) {
  const layout = layoutDiagram(spec)
  const markerId = (tone: string) => `${spec.id}-arrow-${tone}`
  const tones = [...new Set(spec.arrows.map((arrow) => arrow.tone ?? 'neutral'))]

  return (
    <div className="reviewDiagramCanvas">
      <svg viewBox={`0 0 ${layout.width} ${layout.height}`} width={layout.width} role="presentation">
        <defs>
          {tones.map((tone) => (
            <marker key={tone} id={markerId(tone)} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="reviewEdgeHead" data-tone={tone} />
            </marker>
          ))}
          <marker id={`${spec.id}-bar`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="10" markerHeight="12" orient="auto">
            <path d="M 5 0 L 5 10" className="reviewEdgeBar" />
          </marker>
        </defs>
        {spec.arrows.map((arrow, index) => {
          const geometry = edgeGeometry(layout, arrow, spec.arrows)
          const tone = arrow.tone ?? 'neutral'
          const style = arrow.style ?? 'solid'
          return (
            <g key={arrow.id} className="reviewEdge" data-style={style} data-tone={tone}>
              <path
                d={geometry.path}
                fill="none"
                markerEnd={style === 'inhibit' ? `url(#${spec.id}-bar)` : `url(#${markerId(tone)})`}
                markerStart={arrow.direction === 'bidirectional' ? `url(#${markerId(tone)})` : undefined}
              />
              <circle cx={geometry.labelX} cy={geometry.labelY} r="11" />
              <text x={geometry.labelX} y={geometry.labelY} dy="4" textAnchor="middle">{index + 1}</text>
              {style === 'broken' && (
                <text className="reviewEdgeCross" x={geometry.labelX + 16} y={geometry.labelY} dy="5" textAnchor="middle">✕</text>
              )}
            </g>
          )
        })}
        {spec.regions.map((region) => {
          const box = layout.regions[region.id]!
          return (
            <foreignObject key={region.id} x={box.x} y={box.y} width={box.width} height={box.height}>
              <div className="reviewRegion" data-tone={region.tone} data-state={regionState(region.id, highlighted, dimmed)}>
                <RegionBody region={region} hidden={hidden} />
              </div>
            </foreignObject>
          )
        })}
      </svg>
    </div>
  )
}
