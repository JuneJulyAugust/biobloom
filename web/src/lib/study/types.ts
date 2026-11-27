export type UserRole = 'student' | 'parent' | 'admin'

export type QuestionKind = 'authored' | 'official'

export type Choice = {
  id: string
  label: string
  text: string
  markdown: string
}

export type QuestionAttempt = {
  id: number
  questionId: string
  selectedChoiceIds: string[]
  isCorrect: boolean
  submittedAt: string
  attemptNumber: number
}

export type Hint = {
  title: string
  body: string
}

export type Explanation = {
  plainWords: string
  coreRule: string
  answer: string
  readMore: string[]
}

export type QuestionAnalysis = {
  whatYouNeedToKnow: string[]
  memoryHooks: string[]
  tryItYourself: string[]
  whyThisQuestionIsHard: string[]
  reasoningWalkthrough: string[]
  optionAnalysis: string[]
  gapCheck: string[]
}

export type StudyQuestion = {
  id: string
  kind: QuestionKind
  title: string
  prompt: string
  promptMarkdown: string
  choices: Choice[]
  correctChoiceIds: string[]
  conceptIds: string[]
  difficulty: string
  hints: Hint[]
  explanation: Explanation
  analysis: QuestionAnalysis
  latestAttempt?: QuestionAttempt
  lastIncorrectAttempt?: QuestionAttempt
}

export type ChapterConcept = {
  id: string
  title: string
  summary: string
}

export type ChapterStudyDocumentKind = 'essentials' | 'concept' | 'misconceptions'

export type ChapterStudyDocument = {
  id: string
  kind: ChapterStudyDocumentKind
  title: string
  summary: string
  markdown: string
  position: number
}

export type ChapterStudyGuide = {
  essentials: ChapterStudyDocument
  concepts: ChapterStudyDocument[]
  misconceptions: ChapterStudyDocument
}

export type ChapterProgress = {
  authoredAnswered: number
  authoredTotal: number
  officialAnswered: number
  officialTotal: number
  wrongQueueCount: number
}

export type ChapterSummary = {
  id: string
  number: number
  title: string
  focus: string
  progress: ChapterProgress
}

export type ChapterDetail = ChapterSummary & {
  essentials: string[]
  concepts: ChapterConcept[]
  studyGuide?: ChapterStudyGuide
  authoredQuestions: StudyQuestion[]
  officialQuestions: StudyQuestion[]
}

export type ParentChapterProgress = {
  activeSeconds: number | null
  chapterId: string
  chapterTitle: string
  completedAt?: string
  answered: number
  firstSubmittedAt?: string
  latestSubmittedAt?: string
  total: number
  wrongQueueCount: number
}

export type ParentStudentProgress = {
  studentId: string
  studentName: string
  chapters: ParentChapterProgress[]
  weakConcepts: string[]
  recentActivity: string[]
}

export type ParentProgress = {
  parentId: string
  students: ParentStudentProgress[]
}

export type StudyDataProvider = {
  listChapters: () => Promise<ChapterSummary[]>
  getChapter: (chapterId: string) => Promise<ChapterDetail>
  getParentProgress: (parentId: string) => Promise<ParentProgress>
}
