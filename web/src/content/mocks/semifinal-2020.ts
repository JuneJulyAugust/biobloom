import type { MockQuestion } from '@/lib/study/open-mock'

export const semifinal2020Key = 'https://www.usabo-trc.org/sites/default/files/allfiles/2020%20USABO%20Semifinal%20Exam%20Answer%20Key.pdf'
export const semifinal2020Paper = 'https://www.usabo-trc.org/sites/default/files/allfiles/2020%20USABO%20Semifinal%20Exam.pdf'

// Page, weight, printed response mode and highlighted letters in the June 24 key.
// Several select-all items have just one correct option. Q92 says select one but highlights D and E.
const entries: [page: number, points: number, format: 'multiple' | 'single', key: string][] = [
  [2, 1.5, 'single', 'b'], // 1
  [3, 2, 'single', 'd'], // 2
  [4, 2, 'single', 'd'], // 3
  [4, 1.5, 'single', 'e'], // 4
  [5, 1.5, 'single', 'a'], // 5
  [6, 1, 'single', 'b'], // 6
  [7, 1.5, 'multiple', 'e'], // 7
  [8, 1, 'single', 'a'], // 8
  [9, 1.5, 'multiple', 'bd'], // 9
  [10, 1.5, 'multiple', 'bcd'], // 10
  [11, 1.5, 'single', 'c'], // 11
  [12, 2, 'single', 'c'], // 12
  [12, 1.5, 'multiple', 'abcde'], // 13
  [13, 2, 'multiple', 'bd'], // 14
  [13, 1.5, 'multiple', 'ac'], // 15
  [14, 1.5, 'single', 'c'], // 16
  [15, 2, 'single', 'b'], // 17
  [15, 1, 'multiple', 'ace'], // 18
  [16, 2, 'multiple', 'abce'], // 19
  [16, 1.5, 'multiple', 'c'], // 20
  [17, 1.5, 'multiple', 'e'], // 21
  [18, 1.5, 'single', 'd'], // 22
  [20, 1, 'single', 'c'], // 23
  [20, 1, 'single', 'a'], // 24
  [20, 1, 'single', 'e'], // 25
  [21, 1, 'single', 'b'], // 26
  [22, 1, 'multiple', 'be'], // 27
  [23, 2, 'multiple', 'c'], // 28
  [23, 1.5, 'single', 'd'], // 29
  [24, 1, 'multiple', 'ac'], // 30
  [24, 2, 'multiple', 'bce'], // 31
  [25, 1.5, 'multiple', 'bd'], // 32
  [26, 1.5, 'multiple', 'bc'], // 33
  [26, 2, 'multiple', 'ab'], // 34
  [27, 1, 'multiple', 'ace'], // 35
  [28, 1.5, 'single', 'e'], // 36
  [29, 1.5, 'single', 'c'], // 37
  [29, 1, 'single', 'e'], // 38
  [30, 2, 'single', 'b'], // 39
  [31, 1.5, 'single', 'c'], // 40
  [31, 1.5, 'multiple', 'bd'], // 41
  [32, 1.5, 'single', 'c'], // 42
  [33, 2, 'multiple', 'abd'], // 43
  [33, 1.5, 'single', 'c'], // 44
  [34, 1.5, 'single', 'd'], // 45
  [35, 1, 'multiple', 'bd'], // 46
  [36, 1.5, 'single', 'b'], // 47
  [36, 1, 'multiple', 'ad'], // 48
  [37, 1.5, 'multiple', 'b'], // 49
  [37, 1, 'single', 'c'], // 50
  [38, 2, 'multiple', 'b'], // 51
  [38, 1.5, 'multiple', 'ac'], // 52
  [39, 1.5, 'single', 'c'], // 53
  [40, 1.5, 'multiple', 'bde'], // 54
  [40, 1.5, 'single', 'a'], // 55
  [41, 2, 'multiple', 'bc'], // 56
  [42, 1.5, 'single', 'd'], // 57
  [43, 1, 'single', 'd'], // 58
  [43, 1, 'single', 'd'], // 59
  [44, 2, 'multiple', 'cde'], // 60
  [45, 1.5, 'single', 'e'], // 61
  [46, 1.5, 'single', 'e'], // 62
  [47, 1.5, 'single', 'a'], // 63
  [48, 2, 'single', 'd'], // 64
  [49, 2, 'multiple', 'bc'], // 65
  [50, 1.5, 'single', 'd'], // 66
  [51, 1.5, 'multiple', 'ad'], // 67
  [52, 2, 'multiple', 'bc'], // 68
  [53, 2, 'multiple', 'ae'], // 69
  [54, 1.5, 'single', 'b'], // 70
  [54, 1, 'multiple', 'abc'], // 71
  [55, 2, 'multiple', 'bcd'], // 72
  [55, 1, 'single', 'd'], // 73
  [56, 2, 'multiple', 'ab'], // 74
  [57, 1.5, 'single', 'a'], // 75
  [57, 1.5, 'single', 'e'], // 76
  [58, 1.5, 'single', 'b'], // 77
  [58, 1, 'single', 'a'], // 78
  [58, 1, 'multiple', 'ace'], // 79
  [59, 1.5, 'multiple', 'bd'], // 80
  [60, 1.5, 'multiple', 'abcde'], // 81
  [60, 2, 'single', 'a'], // 82
  [61, 2, 'single', 'c'], // 83
  [62, 1.5, 'single', 'b'], // 84
  [63, 1.5, 'multiple', 'ac'], // 85
  [64, 1.5, 'single', 'c'], // 86
  [65, 1, 'multiple', 'd'], // 87
  [66, 1.5, 'multiple', 'acd'], // 88
  [67, 1, 'single', 'a'], // 89
  [68, 1.5, 'single', 'b'], // 90
  [69, 1, 'single', 'c'], // 91
  [69, 1.5, 'single', 'de'], // 92
  [70, 2, 'multiple', 'abe'], // 93
  [71, 1.5, 'single', 'b'], // 94
  [71, 1.5, 'single', 'b'], // 95
  [72, 1.5, 'multiple', 'ad'], // 96
  [73, 1, 'single', 'e'], // 97
  [73, 2, 'single', 'b'], // 98
  [74, 1.5, 'multiple', 'be'], // 99
  [75, 1.5, 'multiple', 'bc'], // 100
]

// The first page of each shared figure or passage can precede the question.
const passagePages: Record<number, number> = {
  17: 14, 23: 19, 24: 19, 25: 19, 28: 22, 32: 24, 40: 30, 43: 32,
  47: 35, 49: 36, 50: 36, 51: 36, 64: 47, 69: 52, 70: 52, 77: 57, 78: 57,
}

export const semifinal2020: MockQuestion[] = entries.map(([page, points, format, key], index) => {
  const number = index + 1
  const passage = passagePages[number]
  return {
    id: `semi-2020-Q${String(number).padStart(2, '0')}`,
    sheet: { page: passage ?? page, part: 1, printedNumber: String(number) },
    number, format: format === 'multiple' ? 'partial-multiple' : 'single', points,
    promptMarkdown: `Use question **${number}** on page ${page} of the 2020 semifinal. ${passage ? `Read the shared material on page ${passage} first. ` : ''}**${points} ${points === 1 ? 'point' : 'points'}**`,
    choices: [...'abcde'].map(id => ({
      id, label: id.toUpperCase(), text: '', markdown: '',
    })),
    correctChoiceIds: [...key],
    hints: [],
    explanation: number === 92
      ? 'The paper asks for one choice, but the publisher highlights both D and E. BioBloom accepts either one for practice.'
      : format === 'multiple'
        ? 'Compare all five options. One mismatch earns 70% of the item value and two earn 20%. A blank earns zero.'
        : 'The publisher highlights one option for this question.',
  }
})
