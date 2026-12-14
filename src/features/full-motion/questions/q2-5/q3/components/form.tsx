import type { MotionQuestion } from '../../../../types'
import type { JourneyQuestion } from '@/types/journey-question.types'
import { FullMotionQuestionAnswerForm } from '../../components/answer-form'

type Props = {
  question: MotionQuestion
  legacyQuestion?: JourneyQuestion
  selectedAnswer: string
  isLastStep: boolean
  onAnswer: (questionId: string, answerId: string) => void
  onBack: () => void
  onNext: () => void
}

export function RelationshipQuestionForm(props: Props) {
  return <FullMotionQuestionAnswerForm {...props} />
}
