import type { MotionQuestion } from '@/types/full-motion.types'

type Props = {
  question?: MotionQuestion
  selectedAnswer: string
}

export function FullMotionReviewQuestion2({ question, selectedAnswer }: Props) {
  const selectedOption = question?.answers.find((answer) => (
    answer.id === selectedAnswer || answer.label === selectedAnswer
  ))
  const answerText = selectedOption?.label ?? selectedAnswer

  if (!answerText) return null

  return (
    <article
      className="fm-review-q2"
      aria-label={`Thành tựu: ${answerText}`}
    >
      <img className="fm-review-q2-paper" src="/review/giay-vo-trang-doc.png" alt="" aria-hidden="true" />
      <p className="fm-review-q2-answer">{answerText}</p>
      <span className="fm-review-q2-tape">THÀNH TỰU</span>
    </article>
  )
}
