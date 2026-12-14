import type { MotionQuestion } from '../../../../types'
import { FullMotionQuestionText } from '../../components/question-text'

type Props = { question: MotionQuestion; flowNumber: number }

export function CareerQuestionText(props: Props) {
  return <FullMotionQuestionText {...props} />
}
