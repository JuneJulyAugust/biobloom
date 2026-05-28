import {
  ch05AuthoredQuestions,
  ch05OfficialQuestions,
  ch15AuthoredQuestions,
  ch15OfficialQuestions,
} from './generated-question-fixtures'
import type { ChapterDetail, ParentProgress } from './types'

export const mockChapters: ChapterDetail[] = [
  {
    id: 'ch05',
    number: 5,
    title: 'The Structure and Function of Large Biological Molecules',
    focus: 'Protein, lipid, carbohydrate, and nucleic acid foundations.',
    progress: {
      authoredAnswered: 12,
      authoredTotal: ch05AuthoredQuestions.length,
      officialAnswered: 8,
      officialTotal: ch05OfficialQuestions.length,
      wrongQueueCount: 5,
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
    authoredQuestions: ch05AuthoredQuestions,
    officialQuestions: ch05OfficialQuestions,
  },
  {
    id: 'ch15',
    number: 15,
    title: 'The Chromosomal Basis of Inheritance',
    focus: 'Sex linkage, recombination, chromosome alterations, and inheritance patterns.',
    progress: {
      authoredAnswered: 9,
      authoredTotal: ch15AuthoredQuestions.length,
      officialAnswered: 4,
      officialTotal: ch15OfficialQuestions.length,
      wrongQueueCount: 7,
    },
    essentials: [
      'Genes on the same chromosome can be linked and separated by crossing over.',
      'X-linked inheritance follows chromosome transmission, not equal parent contribution.',
      'Chromosome alterations can change gene dosage or gene position.',
    ],
    concepts: [
      {
        id: 'ch15/sex-linked-inheritance',
        title: 'Sex-linked Inheritance',
        summary: 'How X and Y chromosome transmission changes inheritance patterns.',
      },
      {
        id: 'ch15/linkage-and-recombination',
        title: 'Linkage and Recombination',
        summary: 'Why linked genes are inherited together unless crossing over separates them.',
      },
      {
        id: 'ch15/x-inactivation',
        title: 'X Inactivation',
        summary: 'Random inactivation of one X chromosome creates dosage compensation and mosaicism.',
      },
    ],
    authoredQuestions: ch15AuthoredQuestions,
    officialQuestions: ch15OfficialQuestions,
  },
]

export const mockParentProgress: ParentProgress = {
  parentId: 'parent-demo',
  students: [
    {
      studentId: 'student-demo',
      studentName: 'Cindy',
      chapters: mockChapters.map((chapter) => ({
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        answered: chapter.progress.authoredAnswered + chapter.progress.officialAnswered,
        total: chapter.progress.authoredTotal + chapter.progress.officialTotal,
        wrongQueueCount: chapter.progress.wrongQueueCount,
      })),
      weakConcepts: ['ch15/sex-linked-inheritance', 'ch05/protein-structure-levels'],
      recentActivity: ['Answered ch15-AQ001 correctly', 'Reviewed 2024-Q02 explanation'],
    },
  ],
}
