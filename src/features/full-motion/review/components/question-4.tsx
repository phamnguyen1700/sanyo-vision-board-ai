import type { MotionQuestion } from '@/types/full-motion.types'

type Props = {
  question?: MotionQuestion
  selectedAnswer: string
}

export function FullMotionReviewQuestion4({ question, selectedAnswer }: Props) {
  const selectedOption = question?.answers.find((answer) => (
    answer.id === selectedAnswer || answer.label === selectedAnswer
  ))
  const answerText = selectedOption?.label ?? selectedAnswer

  if (!answerText) return null

  return (
    <article className="fm-review-q4" aria-label={`Điểm đến: ${answerText}`}>
      <img className="fm-review-q4-red-paper" src="/review/review-q4/giay-do-hoa-tiet-co-dien.png" alt="" aria-hidden="true" />
      <img className="fm-review-q4-paper" src="/review/review-q4/to-giay-vo-trang-doc.png" alt="" aria-hidden="true" />
      <p className="fm-review-q4-answer">{answerText}</p>
      <span className="fm-review-q4-banner">DU LỊCH</span>
    </article>
  )
}
