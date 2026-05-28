import { mockChapters, mockParentProgress } from './mock-data'
import type { ChapterDetail, StudyDataProvider } from './types'

function chapterSummary(chapter: ChapterDetail) {
  const { authoredQuestions, concepts, essentials, officialQuestions, ...summary } = chapter
  void authoredQuestions
  void concepts
  void essentials
  void officialQuestions
  return summary
}

export const mockStudyDataProvider: StudyDataProvider = {
  async listChapters() {
    return mockChapters.map(chapterSummary)
  },

  async getChapter(chapterId) {
    const chapter = mockChapters.find((item) => item.id === chapterId)
    if (!chapter) {
      throw new Error(`Unknown chapter: ${chapterId}`)
    }
    return chapter
  },

  async getParentProgress(parentId) {
    if (parentId !== mockParentProgress.parentId) {
      return { parentId, students: [] }
    }
    return mockParentProgress
  },
}
