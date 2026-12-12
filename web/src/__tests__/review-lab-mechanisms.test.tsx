import { act, cleanup, fireEvent, render, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConceptStructure } from '@/components/december-review/concept-structure'
import { conceptExamples } from '@/components/december-review/concept-examples'
import { ReviewDiagram } from '@/components/december-review/review-diagram'
import { MechanismPlayer } from '@/components/december-review/lab-experiment'
import { MechanismScene } from '@/components/december-review/lab-mechanisms'
import { loadReviewCorpus } from '@/lib/review/load-review-corpus'
import { labCoverSource, type LabScenario } from '@/lib/review/content-schema'
import complement from '@/content/review/labs/lab-complement-antibodies.json'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('guided lab illustrations', () => {
  it('pairs each concept node with a concrete example and retains each relationship in worked diagrams', async () => {
    const { cards, concepts, labs, diagrams } = await loadReviewCorpus(path.resolve('src/content/review'))
    const maps = [
      ...Object.values(concepts.lessons).map(lesson => lesson.map),
      ...cards.flatMap(card => card.lesson?.additionalMaps ?? []),
      ...labs.flatMap(lab => lab.model ? [lab.model] : []),
    ]
    for (const map of maps) {
      const cues = conceptExamples[map.id]!.cues
      expect(cues, map.id).toHaveLength(map.nodes.length)
      const view = renderToStaticMarkup(<ConceptStructure map={map} />)
      expect(view).not.toMatch(/NaN|Infinity|undefined/)
      expect(view.match(/class="conceptExample"/g)).toHaveLength(map.nodes.length)
      const illustrations = view.match(/class="conceptIllustration"/g) ?? []
      expect(illustrations, map.id).toHaveLength(map.nodes.length)
      for (const cue of cues) expect(cue.trim(), map.id).not.toBe('')
    }
    for (const spec of diagrams) {
      const html = renderToStaticMarkup(<ReviewDiagram spec={spec} compact />)
      expect(html.match(/class="reviewRegion"/g), spec.id).toHaveLength(spec.regions.length)
      expect(html.match(/class="reviewDiagramEdgeGlyph"/g) ?? [], spec.id).toHaveLength(spec.arrows.length)
      expect(html).not.toContain('foreignObject')
    }
  })

  it('renders every authored stage, including both endpoints, with finite coordinates', async () => {
    const { cards, concepts, labs } = await loadReviewCorpus(path.resolve('src/content/review'))
    const assets = new Set(Object.values(concepts.lessons).map((lesson) => lesson.figure.src))
    for (const card of cards) {
      if (card.lesson?.figure) assets.add(card.lesson.figure.src)
      for (const option of card.options) {
        if (option.illustration) assets.add(option.illustration.src)
      }
    }
    for (const lab of labs) {
      assets.add(labCoverSource(lab.id))
      for (const figure of lab.figures ?? []) assets.add(figure.src)
      for (const scenario of lab.experiment!.scenarios) {
        for (const [stage, frame] of scenario.frames.entries()) {
          for (const progress of [0, 0.5, 1]) {
            const svg = renderToStaticMarkup(
              <MechanismScene
                id={scenario.visual ?? scenario.id}
                stage={stage}
                progress={progress}
                title={frame.title}
              />
            )
            expect(svg, lab.id + ' / ' + scenario.id).toContain('<svg')
            expect(svg).not.toMatch(/NaN|Infinity|undefined/)
            for (const match of svg.matchAll(/<image[^>]+href="([^"]+)"/g)) assets.add(match[1]!)
          }
        }
      }
    }
    for (const src of assets) {
      expect(src, src).toMatch(/^\/review\//)
      const bytes = readFileSync(path.join('public', src))
      expect(bytes.subarray(0, 42).toString(), src).not.toContain('https://git-lfs.github.com/spec/')
      if (src.endsWith('.webp')) {
        expect(bytes.subarray(0, 4).toString(), src).toBe('RIFF')
        expect(bytes.subarray(8, 12).toString(), src).toBe('WEBP')
      }
    }
    const table = labs.find((l) => l.id === 'lab-codon-decoder')!.referenceTables![0]
    const codons = table.rows.flatMap((row) => row.slice(1))
    expect(new Set(codons.map((entry) => entry.split(' ')[0])).size).toBe(64)
    expect(codons.filter((entry) => entry.endsWith('Stop')).sort()).toEqual([
      'UAA · Stop',
      'UAG · Stop',
      'UGA · Stop',
    ])
  })

  it('uses the cardiac excitation plate in both lessons and carries the venous parcel through the aorta', async () => {
    const { labs, concepts } = await loadReviewCorpus(path.resolve('src/content/review'))
    const heart = labs.find((lab) => lab.id === 'lab-heart-vessel-atlas')!
    const plate = heart.figures!.find((figure) => figure.scenarioId === 'excitation')!
    expect(plate.src).toBe('/review/physiology/vander-12-14-cardiac-excitation.webp')
    expect(plate.source.label).toContain('Figure 12.14, p. 374')
    expect(concepts.lessons['cardiac-valves']!.figure.src).toBe(plate.src)

    const route = heart.experiment!.scenarios.find((scenario) => scenario.id === 'pulmonary')!
    const landmarksAtEnd = route.frames.map((frame, stage) => {
      const svg = renderToStaticMarkup(
        <MechanismScene id="pulmonary" stage={stage} progress={1} title={frame.title} />
      )
      return svg.match(/data-parcel="([^"]+)"/)?.[1]
    })
    expect(landmarksAtEnd).toEqual([
      'Right ventricle',
      'Pulmonary capillaries',
      'Left atrium',
      'Left ventricle',
      'Systemic arteries',
      'Inferior vena cava',
    ])
    const ejection = Array.from(
      { length: 101 },
      (_, i) =>
        renderToStaticMarkup(
          <MechanismScene id="pulmonary" stage={4} progress={i / 100} title="Ejection" />
        ).match(/data-parcel="([^"]+)"/)?.[1]
    )
    expect([...new Set(ejection)]).toEqual([
      'Left ventricle',
      'Left ventricular outflow',
      'Aortic valve',
      'Aortic root',
      'Ascending aorta',
      'Aortic arch',
      'Aorta to body',
      'Systemic arteries',
    ])
  })

  it('references the three provided textbooks and gives each Explore stage its own illustrated state', async () => {
    const corpus = await loadReviewCorpus(path.resolve('src/content/review'))
    expect(JSON.stringify(corpus)).not.toMatch(/openstax|cnx\.org/i)
    for (const author of ['Vander', 'Alberts', 'Pierce']) {
      expect(
        corpus.labs.some((lab) =>
          lab.figures?.some((figure) => figure.source.provided && figure.source.label.includes(author))
        )
      ).toBe(true)
    }
    for (const lab of corpus.labs) {
      for (const scenario of lab.experiment!.scenarios) {
        const drawings = scenario.frames.map((_, stage) =>
          renderToStaticMarkup(
            <MechanismScene
              id={scenario.visual ?? scenario.id}
              stage={stage}
              progress={0.93}
              title="Illustrated state"
            />
          ).replace(/data-stage="\d+"/g, '')
        )
        expect(new Set(drawings).size, lab.id + ' / ' + scenario.id).toBe(drawings.length)
      }
    }
  })

  it('switches to the synthase figure at proton return and shows the feedback direction for autonomous cortisol', () => {
    const markup = (id: string, stage: number) =>
      renderToStaticMarkup(<MechanismScene id={id} stage={stage} progress={1} title="Mechanism" />)
    expect(markup('coupled', 0)).toContain('alberts-14-18.webp')
    expect(markup('coupled', 2)).toContain('alberts-14-3.webp')
    expect(markup('cortisol-high', 2)).toContain('↓ Plasma ACTH')
  })

  it('pauses the drawing, resumes it, loops at the last frame and replays from the start', () => {
    vi.useFakeTimers()
    const scenario = complement.lab.experiment.scenarios.find((s) => s.id === 'pore') as LabScenario
    const { container } = render(<MechanismPlayer scenario={scenario} active onActivate={() => {}} />)
    const view = within(container)
    const svg = container.querySelector('svg[data-scene]')!
    act(() => vi.advanceTimersByTime(800))
    fireEvent.click(view.getByRole('button', { name: 'Pause' }))
    const frozen = svg.innerHTML
    act(() => vi.advanceTimersByTime(6000))
    expect(svg.innerHTML).toBe(frozen)
    fireEvent.click(view.getByRole('button', { name: 'Play' }))
    act(() => vi.advanceTimersByTime(500))
    expect(svg.innerHTML).not.toBe(frozen)
    fireEvent.click(view.getByRole('button', { name: 'Previous frame' }))
    expect(svg).toHaveAttribute('data-stage', '2')
    fireEvent.click(view.getByRole('button', { name: 'Play' }))
    act(() => vi.advanceTimersByTime(5200))
    expect(svg).toHaveAttribute('data-stage', '0')
    fireEvent.click(view.getByRole('button', { name: 'Next frame' }))
    fireEvent.click(view.getByRole('button', { name: 'Replay' }))
    expect(svg).toHaveAttribute('data-stage', '0')
  })

  it('starts as a still illustration when reduced motion is requested', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const scenario = complement.lab.experiment.scenarios[0] as LabScenario
    const { container } = render(<MechanismPlayer scenario={scenario} active onActivate={() => {}} />)
    expect(within(container).getByRole('button', { name: 'Play' })).toBeVisible()
  })
})
