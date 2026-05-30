import { ch05AuthoredQuestions } from './generated-question-fixtures'
import type { ChapterDetail, ChapterStudyGuide, ParentProgress } from './types'

const localTestingQuestions = ch05AuthoredQuestions.slice(0, 6)

const ch05StudyGuide: ChapterStudyGuide = {
  essentials: {
    id: 'ch05/essentials',
    kind: 'essentials',
    markdown: '# Chapter 5 Essentials\n\nMacromolecules are built, folded, and used according to structure.',
    position: 1,
    summary: 'Macromolecules are built, folded, and used according to structure.',
    title: 'Chapter 5 Essentials',
  },
  concepts: [
    {
      id: 'ch05/protein-structure-levels',
      kind: 'concept',
      markdown: '## Core Idea\nPrimary, secondary, tertiary, and quaternary structure describe different levels of protein organization.',
      position: 1,
      summary: 'Primary, secondary, tertiary, and quaternary structure describe protein organization.',
      title: 'Protein Structure Levels',
    },
    {
      id: 'ch05/amino-acids-and-peptide-bonds',
      kind: 'concept',
      markdown: '## Core Idea\nAmino acid sequence is linked by peptide bonds and read from N-terminus to C-terminus.',
      position: 2,
      summary: 'Amino acids form peptide-bonded polypeptides.',
      title: 'Amino Acids and Peptide Bonds',
    },
    {
      id: 'ch05/lipids',
      kind: 'concept',
      markdown: '## Core Idea\nLipids are hydrophobic molecules that store energy, build membranes, and act as signals.',
      position: 3,
      summary: 'Hydrophobic molecules that store energy and build membranes.',
      title: 'Lipids',
    },
  ],
  misconceptions: {
    id: 'ch05/misconceptions',
    kind: 'misconceptions',
    markdown: '# Chapter 5 Misconceptions\n\nDo not confuse backbone bonds with side-chain interactions.',
    position: 1,
    summary: 'Do not confuse backbone bonds with side-chain interactions.',
    title: 'Chapter 5 Misconceptions',
  },
}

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
    studyGuide: ch05StudyGuide,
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
