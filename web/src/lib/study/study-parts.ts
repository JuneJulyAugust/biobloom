export const studyParts = [
  { id: 'cell-biology', name: 'Cell biology', textbook: 'Units 1–2', focus: true, ranges: [[2, 12]] },
  { id: 'plant-physiology', name: 'Plant anatomy and physiology', textbook: 'Unit 6', focus: true, ranges: [[35, 39]] },
  { id: 'animal-physiology', name: 'Animal anatomy and physiology', textbook: 'Unit 7', focus: true, ranges: [[40, 50]] },
  { id: 'genetics', name: 'Genetics', textbook: 'Unit 3 + population genetics', focus: true, ranges: [[13, 21], [23, 23]] },
  { id: 'ethology', name: 'Ethology', textbook: 'Animal Behavior, Unit 7', focus: false, ranges: [[51, 51]] },
  { id: 'biosystematics', name: 'Biosystematics', textbook: 'Introduction and Units 4–5', focus: false, ranges: [[1, 1], [22, 22], [24, 34]] },
  { id: 'ecology', name: 'Ecology', textbook: 'Unit 8', focus: false, ranges: [[52, 56]] },
] as const

export function studyPartForChapter(chapterNumber: number) {
  return studyParts.find((part) => part.ranges.some(
    ([first, last]) => first <= chapterNumber && chapterNumber <= last,
  ))
}
