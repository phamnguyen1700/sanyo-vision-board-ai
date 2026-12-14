import type { MotionQuestion } from '../../../../types'
import { FullMotionQuestionText } from '../../components/question-text'

type Props = { question: MotionQuestion; flowNumber: number }

export function LearningQuestionText(props: Props) {
  return <FullMotionQuestionText {...props} />
}
