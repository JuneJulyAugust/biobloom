import { describe, expect, it } from 'vitest'

describe('Markdown database import profiles', () => {
  it('defaults to the lightweight local testing profile', async () => {
    const { resolveImportProfile } = await import('../../scripts/lib/import-profile.mjs')

    expect(resolveImportProfile({})).toEqual({
      profile: 'light',
      chapterIds: ['ch05', 'ch15'],
      questionLimitPerChapter: undefined,
      questionLimitByChapter: { ch15: 6 },
    })
  })

  it('supports a full profile for all discovered chapters with no question limits', async () => {
    const { resolveImportProfile } = await import('../../scripts/lib/import-profile.mjs')

    expect(resolveImportProfile({ BIOBLOOM_IMPORT_PROFILE: 'full' })).toEqual({
      profile: 'full',
      chapterIds: 'all',
      questionLimitPerChapter: undefined,
      questionLimitByChapter: {},
    })
  })

  it('lets explicit chapter and limit variables override profile defaults', async () => {
    const { resolveImportProfile } = await import('../../scripts/lib/import-profile.mjs')

    expect(
      resolveImportProfile({
        BIOBLOOM_IMPORT_PROFILE: 'full',
        BIOBLOOM_IMPORT_CHAPTER_IDS: 'ch05',
        BIOBLOOM_IMPORT_QUESTION_LIMIT_BY_CHAPTER: 'ch05:3',
      }),
    ).toEqual({
      profile: 'full',
      chapterIds: ['ch05'],
      questionLimitPerChapter: undefined,
      questionLimitByChapter: { ch05: 3 },
    })
  })

  it('rejects invalid limit configuration instead of silently guessing', async () => {
    const { resolveImportProfile } = await import('../../scripts/lib/import-profile.mjs')

    expect(() =>
      resolveImportProfile({ BIOBLOOM_IMPORT_QUESTION_LIMIT_BY_CHAPTER: 'ch05:zero' }),
    ).toThrow('BIOBLOOM_IMPORT_QUESTION_LIMIT_BY_CHAPTER must look like ch15:6')
  })
})
