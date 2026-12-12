const profiles = {
  light: {
    chapterIds: ['ch05', 'ch15'],
    questionLimitPerChapter: undefined,
    questionLimitByChapter: { ch15: 6 },
  },
  full: {
    chapterIds: 'all',
    questionLimitPerChapter: undefined,
    questionLimitByChapter: {},
  },
}

/** @param {Record<string, string | undefined>} [environment] */
export function resolveImportProfile(environment = process.env) {
  const profile = environment.BIOBLOOM_IMPORT_PROFILE ?? 'light'
  const defaults = profiles[profile]
  if (!defaults) {
    throw new Error('BIOBLOOM_IMPORT_PROFILE must be light or full')
  }

  return {
    profile,
    chapterIds: parseChapterIds(environment.BIOBLOOM_IMPORT_CHAPTER_IDS, defaults.chapterIds),
    questionLimitPerChapter: parseQuestionLimit(
      environment.BIOBLOOM_IMPORT_QUESTION_LIMIT_PER_CHAPTER,
      defaults.questionLimitPerChapter,
    ),
    questionLimitByChapter: parseQuestionLimitByChapter(
      environment.BIOBLOOM_IMPORT_QUESTION_LIMIT_BY_CHAPTER,
      defaults.questionLimitByChapter,
    ),
  }
}

function parseChapterIds(rawValue, defaultValue) {
  if (rawValue === undefined) return defaultValue
  if (rawValue.trim() === 'all') return 'all'

  return rawValue
    .split(',')
    .map((chapterId) => chapterId.trim())
    .filter(Boolean)
}

function parseQuestionLimit(rawValue, defaultValue) {
  if (rawValue === undefined) return defaultValue
  if (rawValue.trim() === 'all') return undefined

  const limit = Number(rawValue)
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error('BIOBLOOM_IMPORT_QUESTION_LIMIT_PER_CHAPTER must be a positive integer or all')
  }

  return limit
}

function parseQuestionLimitByChapter(rawValue, defaultValue) {
  if (rawValue === undefined) return { ...defaultValue }
  if (!rawValue.trim()) return {}

  return Object.fromEntries(
    rawValue
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        const [chapterId, rawLimit] = item.split(':').map((part) => part.trim())
        const limit = Number(rawLimit)
        if (!chapterId || !Number.isInteger(limit) || limit < 1) {
          throw new Error('BIOBLOOM_IMPORT_QUESTION_LIMIT_BY_CHAPTER must look like ch15:6')
        }

        return [chapterId, limit]
      }),
  )
}
