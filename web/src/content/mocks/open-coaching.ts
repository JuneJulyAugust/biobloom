export type OpenCoaching = {
  aim: string
  steps: string[]
  trap: string
  check: string
  answer: string
  distractors?: Record<string, string>
  caution?: string
  focus?: boolean
}
