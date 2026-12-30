import type { MotionQuestion } from '@/types/full-motion.types'

type Props = {
  question?: MotionQuestion
  selectedAnswer: string
}

export function FullMotionReviewQuestion3({ question, selectedAnswer }: Props) {
  const selectedOption = question?.answers.find((answer) => (
    answer.id === selectedAnswer || answer.label === selectedAnswer
  ))
  const answerText = selectedOption?.label ?? selectedAnswer

  if (!answerText) return null

  return (
    <article className="fm-review-q3" aria-label={`Duyên tình: ${answerText}`}>
      <img className="fm-review-q3-red-paper" src="/review/review-q3/giay-do-hoa-tiet-co-dien.png" alt="" aria-hidden="true" />
      <img className="fm-review-q3-memo" src="/review/review-q3/so-luu-niem-gingham-do-trang.png" alt="" aria-hidden="true" />
      <img className="fm-review-q3-star fm-review-ambient-tilt" src="/review/review-q3/sao-vang.png" alt="" aria-hidden="true" />
      <p className="fm-review-q3-answer">{answerText}</p>
      <span className="fm-review-q3-banner">ĐƯỜNG TÌNH</span>
    </article>
  )
}
