import type { MotionQuestion } from '@/types/full-motion.types'
import type { Question } from '@/types/question.types'
import { FullMotionQuestionAnswerForm } from '../../components/answer-form'

type Props = {
  question: MotionQuestion
  configuredQuestion?: Question
  editing: boolean
  selectedAnswer: string
  isLastStep: boolean
  onAnswer: (questionId: string, answerId: string) => void
  onBack: () => void
  onNext: () => void
}

export function RelationshipQuestionForm(props: Props) {
  return <FullMotionQuestionAnswerForm {...props} />
}
