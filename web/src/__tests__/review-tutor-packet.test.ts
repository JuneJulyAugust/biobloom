import { describe, expect, it } from 'vitest'

import { buildDailyTutorPacket, RELATIONSHIP_TUTOR_PROMPT } from '@/lib/review/tutor-packet'

describe('buildDailyTutorPacket', () => {
  it('generates a zero-PII daily handoff packet with revealed flags and the relationship tutor prompt', () => {
    const packet = buildDailyTutorPacket({
      localDate: '2026-12-01',
      concepts: ['ch43/innate-immunity'],
      labTitle: 'Acute inflammation and immune trafficking',
      items: [
        {
          questionId: '2022-Q27',
          stem: 'You accidentally poke yourself with a rusted nail...',
          choices: [
            { label: 'A', text: 'Immune cells traffic via lymphatic vessels.' },
            { label: 'B', text: 'Complement activates, leading to opsonization and lysis.' },
          ],
          selectedChoiceLabels: ['A'],
          answerRevealed: true,
          openTraps: ['partial_truth', 'reversed_direction'],
          topic: 'Inflammation begins at the wound',
          figure: { source: 'Vander, Figure 18.2', caption: 'Follow a neutrophil across the vessel wall.' },
        }, {
          questionId: '2023-Q03',
          stem: 'Which defense is the exception?',
          choices: [],
          selectedChoiceLabels: [],
          answerRevealed: false,
          openTraps: [],
          keyNote: 'A note that would spoil the answer.',
          figure: { source: 'Hidden reference', caption: 'Answer-bearing caption' },
        },
      ],
    })

    expect(packet).toContain('schema: biobloom.tutor-packet.v1')
    expect(packet).toContain('date: 2026-12-01')
    expect(packet).toContain('answerRevealed: true')
    expect(packet).toContain('2022-Q27')
    expect(packet).toContain('partial_truth')
    expect(packet).toContain('topic: "Inflammation begins at the wound"')
    expect(packet).not.toContain('A note that would spoil the answer.')
    expect(packet).toContain('Vander, Figure 18.2')
    expect(packet).toContain('Follow a neutrophil across the vessel wall.')
    expect(packet).not.toContain('Answer-bearing caption')
    expect(packet).not.toContain('Hidden reference')
    expect(packet).toContain(RELATIONSHIP_TUTOR_PROMPT)
    expect(packet).toContain('two or three plausible choices')
    expect(packet).toContain('smaller multiple-choice question')
    expect(packet.toLowerCase()).not.toContain('cindy')
  })
})
