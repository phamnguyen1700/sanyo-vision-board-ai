import type { MotionQuestion } from '../../../types'
import type { JourneyQuestion } from '@/types/journey-question.types'
import { RelationshipQuestionText } from './components/text'
import { RelationshipQuestionForm } from './components/form'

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

export function FullMotionQ3({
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
    <article className="fm-question-step-motion fm-q3-sheet fm-question-step-motion--relationship">
      <div className="fm-question-step-background" aria-hidden="true">
        <img className="fm-question-step-paper" src="/q2-5/to-giay-kem.png" alt="" />
        <img className="fm-question-step-aircon-wind" src="/q2-5/may-lanh-gio.png" alt="" />
      </div>
      <div className="fm-question-step-content">
        <RelationshipQuestionText question={question} flowNumber={flowNumber} />
        <RelationshipQuestionForm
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
