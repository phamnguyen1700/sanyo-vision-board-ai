type AnswerBannerProps = {
  answer: string
  className?: string
}

function splitAnswer(answer: string) {
  const words = answer.trim().split(/\s+/)
  if (words.length < 2) return [answer]

  let bestIndex = 1
  let bestDifference = Number.POSITIVE_INFINITY
  for (let index = 1; index < words.length; index += 1) {
    const firstLine = words.slice(0, index).join(' ')
    const secondLine = words.slice(index).join(' ')
    const difference = Math.abs(firstLine.length - secondLine.length)
    if (difference < bestDifference) {
      bestDifference = difference
      bestIndex = index
    }
  }
  return [words.slice(0, bestIndex).join(' '), words.slice(bestIndex).join(' ')]
}

export function AnswerBanner({ answer, className }: AnswerBannerProps) {
  return (
    <div className={`fm-result-answer-banner${className ? ` ${className}` : ''}`} data-result-answer="true">
      <svg className="fm-result-answer-art" viewBox="0 0 400 80" role="img" aria-label={answer}>
        {splitAnswer(answer).map((line, index, lines) => (
          <text
            key={`${line}-${index}`}
            x="200"
            y={lines.length === 1 ? 51 : index === 0 ? 31 : 69}
            textAnchor="middle"
            fill="#d7193f"
            stroke="#fff"
            strokeWidth="22.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            paintOrder="stroke fill"
            fontFamily="SVN Univers, sans-serif"
            fontSize="30"
            fontWeight="700"
          >
            {line}
          </text>
        ))}
      </svg>
    </div>
  )
}
