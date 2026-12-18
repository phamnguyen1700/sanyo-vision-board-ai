type AnswerBannerProps = {
  answer: string
  className?: string
}

export function AnswerBanner({ answer, className }: AnswerBannerProps) {
  return (
    <div className={`fm-result-answer-banner${className ? ` ${className}` : ''}`} data-result-answer="true">
      {answer}
    </div>
  )
}
