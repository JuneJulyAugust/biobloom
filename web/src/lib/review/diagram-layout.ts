import type { DiagramArrow, DiagramRegion, DiagramSpec } from './content-schema'

export const DIAGRAM_NODE_WIDTH = 196
const LAYER_GAP = 92
const ROW_GAP = 26
const PADDING = 18
const BACK_EDGE_CLEARANCE = 70

export type PositionedRegion = {
  id: string
  layer: number
  x: number
  y: number
  width: number
  height: number
}

export type DiagramLayout = {
  orientation: 'horizontal' | 'vertical'
  width: number
  height: number
  regions: Record<string, PositionedRegion>
  backEdgeIds: string[]
}

export type EdgeGeometry = {
  path: string
  labelX: number
  labelY: number
}

export function regionHeight(region: DiagramRegion): number {
  return 50 + (region.sublabel ? 20 : 0) + (region.badge ? 16 : 0) + (region.items?.length ?? 0) * 18
}

/**
 * Longest-path layering. Edges that close a cycle (back edges found by depth-first search in declared region
 * order) do not constrain layers, so cycle and feedback diagrams still lay out left to right.
 */
export function diagramLayers(spec: DiagramSpec): { layers: string[][]; backEdgeIds: string[] } {
  const regionIds = spec.regions.map((region) => region.id)
  const outgoing = new Map<string, DiagramArrow[]>(regionIds.map((id) => [id, []]))
  for (const arrow of spec.arrows) outgoing.get(arrow.from)?.push(arrow)

  const state = new Map<string, 'visiting' | 'done'>()
  const backEdgeIds = new Set<string>()
  const postOrder: string[] = []

  function visit(id: string) {
    state.set(id, 'visiting')
    for (const arrow of outgoing.get(id) ?? []) {
      const targetState = state.get(arrow.to)
      if (targetState === 'visiting') backEdgeIds.add(arrow.id)
      else if (!targetState) visit(arrow.to)
    }
    state.set(id, 'done')
    postOrder.push(id)
  }
  for (const id of regionIds) if (!state.has(id)) visit(id)

  const layerOf = new Map<string, number>(regionIds.map((id) => [id, 0]))
  for (const id of postOrder.reverse()) {
    for (const arrow of outgoing.get(id) ?? []) {
      if (backEdgeIds.has(arrow.id) || arrow.from === arrow.to) continue
      layerOf.set(arrow.to, Math.max(layerOf.get(arrow.to)!, layerOf.get(id)! + 1))
    }
  }

  const layerCount = Math.max(0, ...layerOf.values()) + 1
  const layers: string[][] = Array.from({ length: layerCount }, () => [])
  for (const id of regionIds) layers[layerOf.get(id)!]!.push(id)
  return { layers, backEdgeIds: [...backEdgeIds] }
}

export function layoutDiagram(spec: DiagramSpec): DiagramLayout {
  const orientation = spec.kind === 'hierarchy' ? 'vertical' : 'horizontal'
  const { layers, backEdgeIds } = diagramLayers(spec)
  const regionsById = new Map(spec.regions.map((region) => [region.id, region]))
  const heightOf = (id: string) => regionHeight(regionsById.get(id)!)
  const regions: Record<string, PositionedRegion> = {}

  if (orientation === 'horizontal') {
    const layerExtents = layers.map((ids) => ids.reduce((sum, id) => sum + heightOf(id), 0) + ROW_GAP * (ids.length - 1))
    const contentHeight = Math.max(...layerExtents)
    layers.forEach((ids, layer) => {
      let y = PADDING + (contentHeight - layerExtents[layer]!) / 2
      for (const id of ids) {
        regions[id] = { id, layer, x: PADDING + layer * (DIAGRAM_NODE_WIDTH + LAYER_GAP), y, width: DIAGRAM_NODE_WIDTH, height: heightOf(id) }
        y += heightOf(id) + ROW_GAP
      }
    })
    return {
      orientation,
      width: PADDING * 2 + layers.length * DIAGRAM_NODE_WIDTH + (layers.length - 1) * LAYER_GAP,
      height: PADDING * 2 + contentHeight + (backEdgeIds.length ? BACK_EDGE_CLEARANCE : 0),
      regions,
      backEdgeIds,
    }
  }

  const layerHeights = layers.map((ids) => Math.max(...ids.map(heightOf)))
  const widest = Math.max(...layers.map((ids) => ids.length))
  const contentWidth = widest * DIAGRAM_NODE_WIDTH + (widest - 1) * ROW_GAP
  let y = PADDING
  layers.forEach((ids, layer) => {
    const rowWidth = ids.length * DIAGRAM_NODE_WIDTH + (ids.length - 1) * ROW_GAP
    let x = PADDING + (contentWidth - rowWidth) / 2
    for (const id of ids) {
      regions[id] = { id, layer, x, y, width: DIAGRAM_NODE_WIDTH, height: heightOf(id) }
      x += DIAGRAM_NODE_WIDTH + ROW_GAP
    }
    y += layerHeights[layer]! + LAYER_GAP / 1.6
  })
  return {
    orientation,
    width: PADDING * 2 + contentWidth + (backEdgeIds.length ? BACK_EDGE_CLEARANCE : 0),
    height: y - LAYER_GAP / 1.6 + PADDING,
    regions,
    backEdgeIds,
  }
}

function boundaryPoint(box: PositionedRegion, towardX: number, towardY: number): [number, number] {
  const centerX = box.x + box.width / 2
  const centerY = box.y + box.height / 2
  const dx = towardX - centerX
  const dy = towardY - centerY
  if (dx === 0 && dy === 0) return [centerX, centerY]
  const scale = Math.min(
    dx === 0 ? Infinity : box.width / 2 / Math.abs(dx),
    dy === 0 ? Infinity : box.height / 2 / Math.abs(dy),
  )
  return [centerX + dx * scale, centerY + dy * scale]
}

/**
 * Forward edges are straight. Back edges, same-layer edges, and the second edge of an opposed pair bend so they
 * neither cross node bodies nor overlap their partner edge.
 */
export function edgeGeometry(layout: DiagramLayout, arrow: DiagramArrow, arrows: DiagramArrow[]): EdgeGeometry {
  const from = layout.regions[arrow.from]!
  const to = layout.regions[arrow.to]!
  const fromCenter: [number, number] = [from.x + from.width / 2, from.y + from.height / 2]
  const toCenter: [number, number] = [to.x + to.width / 2, to.y + to.height / 2]
  const isBack = layout.backEdgeIds.includes(arrow.id)
  const hasOpposite = arrows.some((other) => other.from === arrow.to && other.to === arrow.from)
  const sameLayer = from.layer === to.layer

  let bend = 0
  if (isBack) bend = Math.max(from.height, to.height) / 2 + BACK_EDGE_CLEARANCE
  else if (sameLayer) bend = 48
  else if (hasOpposite) bend = 22

  const midX = (fromCenter[0] + toCenter[0]) / 2
  const midY = (fromCenter[1] + toCenter[1]) / 2
  const length = Math.hypot(toCenter[0] - fromCenter[0], toCenter[1] - fromCenter[1]) || 1
  // Perpendicular pointing below (horizontal layout) or right (vertical layout) of the edge direction.
  let normalX = -(toCenter[1] - fromCenter[1]) / length
  let normalY = (toCenter[0] - fromCenter[0]) / length
  if (layout.orientation === 'horizontal' ? normalY < 0 : normalX < 0) {
    normalX = -normalX
    normalY = -normalY
  }
  const controlX = midX + normalX * bend * 2
  const controlY = midY + normalY * bend * 2

  const [startX, startY] = bend ? boundaryPoint(from, controlX, controlY) : boundaryPoint(from, ...toCenter)
  const [endX, endY] = bend ? boundaryPoint(to, controlX, controlY) : boundaryPoint(to, ...fromCenter)
  const round = (value: number) => Math.round(value * 10) / 10

  if (!bend) {
    return {
      path: `M ${round(startX)} ${round(startY)} L ${round(endX)} ${round(endY)}`,
      labelX: round((startX + endX) / 2),
      labelY: round((startY + endY) / 2),
    }
  }
  return {
    path: `M ${round(startX)} ${round(startY)} Q ${round(controlX)} ${round(controlY)} ${round(endX)} ${round(endY)}`,
    labelX: round(0.25 * startX + 0.5 * controlX + 0.25 * endX),
    labelY: round(0.25 * startY + 0.5 * controlY + 0.25 * endY),
  }
}
