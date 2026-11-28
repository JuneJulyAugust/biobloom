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
        },
      ],
    })

    expect(packet).toContain('schema: biobloom.tutor-packet.v1')
    expect(packet).toContain('date: 2026-12-01')
    expect(packet).toContain('answerRevealed: true')
    expect(packet).toContain('2022-Q27')
    expect(packet).toContain('partial_truth')
    expect(packet).toContain(RELATIONSHIP_TUTOR_PROMPT)
    expect(packet.toLowerCase()).not.toContain('cindy')
  })
})
