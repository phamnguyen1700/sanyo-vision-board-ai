import type { MotionQuestion } from '../../../types'
import type { JourneyQuestion } from '@/types/journey-question.types'
import { CareerQuestionText } from './components/text'
import { CareerQuestionForm } from './components/form'

type Props = {
  question: MotionQuestion
  flowNumber: number
  legacyQuestion?: JourneyQuestion
  selectedAnswer: string
  isLastStep: boolean
  onAnswer: (questionId: string, answerId: string) => void
  onBack: () => void
  onNext: () => void
}

export function FullMotionQ2({
  question,
  flowNumber,
  legacyQuestion,
  selectedAnswer,
  isLastStep,
  onAnswer,
  onBack,
  onNext,
}: Props) {
  return (
    <article className="fm-question-step-motion fm-q2-sheet fm-question-step-motion--career">
      <div className="fm-question-step-background" aria-hidden="true">
        <img className="fm-question-step-red-paper" src="/q2-5/giay-lot-do.png" alt="" />
        <img className="fm-question-step-paper" src="/q2-5/to-giay-kem.png" alt="" />
        <img className="fm-question-step-aircon-wind" src="/q2-5/may-lanh-gio.png" alt="" />
      </div>
      <div className="fm-question-step-content">
        <CareerQuestionText question={question} flowNumber={flowNumber} />
        <CareerQuestionForm
          question={question}
          legacyQuestion={legacyQuestion}
          selectedAnswer={selectedAnswer}
          isLastStep={isLastStep}
          onAnswer={onAnswer}
          onBack={onBack}
          onNext={onNext}
        />
      </div>
    </article>
  )
}
