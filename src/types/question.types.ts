export type QuestionType = 'frame_selection' | 'single_choice'

export interface QuestionAnswer {
  code: string
  content: string
  value: string
  imageUrl: string | null
  sortOrder: number
}

export interface Question {
  code: string
  content: string
  type: QuestionType
  sortOrder: number
  allowCustomAnswer: boolean
  answers: QuestionAnswer[]
}

export interface QuestionsResponse {
  items: Question[]
}
