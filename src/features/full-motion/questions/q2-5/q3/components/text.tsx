import type { MotionQuestion } from '../../../../types'
import { FullMotionQuestionText } from '../../components/question-text'

type Props = { question: MotionQuestion; flowNumber: number }

export function RelationshipQuestionText(props: Props) {
  return <FullMotionQuestionText {...props} />
}
