import { describe, expect, it } from 'vitest'

import type { DiagramSpec } from '@/lib/review/content-schema'
import { diagramLayers, edgeGeometry, layoutDiagram } from '@/lib/review/diagram-layout'
import diagrams from '@/content/review/diagrams.json'

function spec(kind: DiagramSpec['kind'], regionIds: string[], edges: [string, string][]): DiagramSpec {
  return {
    id: 'test',
    kind,
    title: 'Test',
    caption: 'Test',
    altText: 'Test',
    regions: regionIds.map((id) => ({ id, label: id.toUpperCase(), tone: 'neutral' })),
    arrows: edges.map(([from, to], index) => ({ id: `e${index}`, from, to, label: `${from} to ${to}` })),
  }
}

describe('diagram layout', () => {
  it('places each region one layer after its deepest predecessor', () => {
    const { layers } = diagramLayers(spec('flow', ['a', 'b', 'c', 'd'], [['a', 'b'], ['b', 'c'], ['a', 'c'], ['a', 'd']]))
    expect(layers).toEqual([['a'], ['b', 'd'], ['c']])
  })

  it('treats the edge that closes a cycle as a back edge so layering terminates', () => {
    const cycle = spec('cycle', ['a', 'b', 'c'], [['a', 'b'], ['b', 'c'], ['c', 'a']])
    const { layers, backEdgeIds } = diagramLayers(cycle)
    expect(layers).toEqual([['a'], ['b'], ['c']])
    expect(backEdgeIds).toEqual(['e2'])
  })

  it('bends back edges below the row and keeps forward edges straight', () => {
    const cycle = spec('cycle', ['a', 'b', 'c'], [['a', 'b'], ['b', 'c'], ['c', 'a']])
    const layout = layoutDiagram(cycle)
    expect(edgeGeometry(layout, cycle.arrows[0]!, cycle.arrows).path).toMatch(/^M [\d.]+ [\d.]+ L /)
    const back = edgeGeometry(layout, cycle.arrows[2]!, cycle.arrows)
    expect(back.path).toContain(' Q ')
    expect(back.labelY).toBeGreaterThan(layout.regions.a!.y + layout.regions.a!.height)
    expect(back.labelY).toBeLessThanOrEqual(layout.height)
  })

  it('stacks hierarchy layers vertically', () => {
    const layout = layoutDiagram(spec('hierarchy', ['root', 'left', 'right'], [['root', 'left'], ['root', 'right']]))
    expect(layout.orientation).toBe('vertical')
    expect(layout.regions.left!.y).toBeGreaterThan(layout.regions.root!.y)
    expect(layout.regions.left!.y).toBe(layout.regions.right!.y)
  })

  it('keeps every node of every authored diagram inside the canvas without overlap', () => {
    for (const diagram of diagrams as DiagramSpec[]) {
      const layout = layoutDiagram(diagram)
      const boxes = Object.values(layout.regions)
      expect(boxes).toHaveLength(diagram.regions.length)
      for (const box of boxes) {
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.y).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(layout.width)
        expect(box.y + box.height).toBeLessThanOrEqual(layout.height)
      }
      for (const [index, left] of boxes.entries()) {
        for (const right of boxes.slice(index + 1)) {
          const separated =
            left.x + left.width <= right.x || right.x + right.width <= left.x ||
            left.y + left.height <= right.y || right.y + right.height <= left.y
          expect(separated, `${diagram.id}: ${left.id} overlaps ${right.id}`).toBe(true)
        }
      }
    }
  })
})
