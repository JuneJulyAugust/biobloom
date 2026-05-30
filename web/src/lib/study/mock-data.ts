import { ch05AuthoredQuestions } from './generated-question-fixtures'
import type { ChapterDetail, ParentProgress } from './types'

const localTestingQuestions = ch05AuthoredQuestions.slice(0, 6)

export const mockChapters: ChapterDetail[] = [
  {
    id: 'ch05',
    number: 5,
    title: 'The Structure and Function of Large Biological Molecules',
    focus: 'Protein, lipid, carbohydrate, and nucleic acid foundations.',
    progress: {
      authoredAnswered: 0,
      authoredTotal: localTestingQuestions.length,
      officialAnswered: 0,
      officialTotal: 0,
      wrongQueueCount: 0,
    },
    essentials: [
      'Macromolecules are built from smaller monomers by dehydration reactions.',
      'Protein shape depends on interactions across four structure levels.',
      'Lipids are hydrophobic and organize membranes, stored energy, and signals.',
    ],
    concepts: [
      {
        id: 'ch05/protein-structure-levels',
        title: 'Protein Structure Levels',
        summary: 'Primary, secondary, tertiary, and quaternary structure.',
      },
      {
        id: 'ch05/amino-acids-and-peptide-bonds',
        title: 'Amino Acids and Peptide Bonds',
        summary: 'Amino acid backbones form peptide-bonded polypeptides with variable side chains.',
      },
      {
        id: 'ch05/lipids',
        title: 'Lipids',
        summary: 'Hydrophobic molecules that store energy and build membranes.',
      },
    ],
    authoredQuestions: localTestingQuestions,
    officialQuestions: [],
  },
]

export const mockParentProgress: ParentProgress = {
  parentId: 'parent-demo',
  students: [
    {
      studentId: 'student-demo',
      studentName: 'Cindy',
      chapters: mockChapters.map((chapter) => ({
        activeSeconds: null,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        answered: chapter.progress.authoredAnswered + chapter.progress.officialAnswered,
        total: chapter.progress.authoredTotal + chapter.progress.officialTotal,
        wrongQueueCount: chapter.progress.wrongQueueCount,
      })),
      weakConcepts: [],
      recentActivity: [],
    },
  ],
}
