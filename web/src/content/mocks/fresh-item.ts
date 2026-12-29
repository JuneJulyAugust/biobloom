export type FreshItem = [
  question: string, correct: string, wrong1: string, wrong2: string, wrong3: string, wrong4: string,
  explanation: string,
]

export type FreshCheck = [question: string, correct: string, distractor: string, explanation: string]

export type Why = [concept: string, reasoning: string]

export type Contrast = [string, string, string, string]
