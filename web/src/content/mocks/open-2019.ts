import type { MockQuestion } from '@/lib/study/open-mock'

const paper = 'https://www.usabo-trc.org/sites/default/files/allfiles/USABO%2019%20Open%20Exam%20Final.pdf'

// The class PDF gives away Q17 in a photo credit and Q45 in the printed stem.
// Use original practice versions and link to the printed figures only in review.
function companionQuestion(
  number: number, page: number, promptMarkdown: string, options: string[], key: string, explanation: string,
): MockQuestion {
  return {
    id: `2019-paper-Q${number}`,
    number,
    format: 'single',
    promptMarkdown,
    choices: options.map((text, index) => ({
      id: 'abcde'[index]!, label: 'ABCDE'[index]!, text, markdown: text,
    })),
    correctChoiceIds: [key],
    hints: [],
    explanation: `${explanation}\n\n[Compare with the printed question on page ${page} of the 2019 Open](${paper}#page=${page}).`,
  }
}

const additions = [
  companionQuestion(
    17, 7,
    'A plant’s youngest leaves are puckered and brittle, and the tip of the shoot has stopped growing. Older leaves remain green. Which nutrient deficiency best fits these observations?',
    ['Boron', 'Chloride', 'Iron', 'Manganese', 'Zinc'],
    'a',
    'Boron helps cross-link pectins in growing cell walls. A shortage can distort new leaves and damage the growing tip. Iron deficiency also affects young leaves, but the usual clue is yellowing between green veins.',
  ),
  companionQuestion(
    45, 15,
    'Each spring, lake fish release thousands of eggs and sperm into shallow water. The adults leave immediately. Which pattern of survival would you predict for a group of young fish born that spring?',
    [
      'Nearly all survive until a sharp decline in old age.',
      'A modest early decline precedes a much steeper decline late in life.',
      'The same number die in each equal interval of time.',
      'The steepest decline occurs around the middle of the lifespan.',
      'The steepest decline occurs early, followed by a much slower decline.',
    ],
    'e',
    'The young receive little protection from predators and other hazards. Many die early, while those that grow large enough to escape the main hazards have much better prospects. This produces the early drop and long tail of a Type III survivorship curve.',
  ),
  companionQuestion(
    49, 16,
    'The numbered nodes represent ancestral populations. Each option lists the ancestors and living species included in a group. Which group is monophyletic?\n\n![Root 1 splits into 2 and 3. Node 2 joins kangaroo and koala. Node 3 splits into 4 and 5. Node 4 joins giraffe and lion. Node 5 joins squirrel and mouse.](/mocks/open-2019-tree.svg)',
    [
      'Nodes 1, 2 and 4 with kangaroo, koala, giraffe and lion',
      'Nodes 3 and 4 with giraffe, lion and squirrel',
      'Giraffe and lion alone, excluding their common ancestor',
      'Node 4 with koala, giraffe and lion',
      'Nodes 3, 4 and 5 with giraffe, lion, squirrel and mouse',
    ],
    'e',
    'A clade contains a common ancestor and all its descendants. Follow both branches from node 3. One reaches giraffe and lion through node 4, and the other reaches squirrel and mouse through node 5. Leaving out the mouse breaks that clade.',
  ),
]

export function complete2019Open(questions: MockQuestion[]): MockQuestion[] {
  // The chapter bank numbered its 47 entries consecutively. Retain their IDs for saved answers.
  const ordered = [...questions]
  for (const item of additions) ordered.splice(item.number - 1, 0, item)
  return ordered.map((question, index) => ({
    ...question,
    number: index + 1,
    promptMarkdown: question.promptMarkdown.replace(/^## Questions (?:34 to 35|14 and 15)\. /, ''),
  }))
}
