import type { MotionQuestion } from '@/types/full-motion.types'
import { FullMotionQuestionText } from '../../components/question-text'

type Props = { question: MotionQuestion; flowNumber: number }

export function TravelQuestionText(props: Props) {
  return <FullMotionQuestionText {...props} />
}
