import type { MotionQuestion } from '@/types/full-motion.types'

type Props = {
  question?: MotionQuestion
  selectedAnswer: string
}

export function FullMotionReviewQuestion5({ question, selectedAnswer }: Props) {
  const selectedOption = question?.answers.find((answer) => (
    answer.id === selectedAnswer || answer.label === selectedAnswer
  ))
  const answerText = selectedOption?.label ?? selectedAnswer

  if (!answerText) return null

  return (
    <article className="fm-review-q5" aria-label={`Kỹ năng muốn học: ${answerText}`}>
      <img className="fm-review-q5-journal" src="/review/review-q5/so-tay-sticker-archive.png" alt="" aria-hidden="true" />
      <img className="fm-review-q5-ticket fm-review-ambient-tilt" src="/review/review-q5/ve-may-bay.png" alt="" aria-hidden="true" />
      <p className="fm-review-q5-answer">{answerText}</p>
      <span className="fm-review-q5-banner">KỸ NĂNG MỚI</span>
    </article>
  )
}
