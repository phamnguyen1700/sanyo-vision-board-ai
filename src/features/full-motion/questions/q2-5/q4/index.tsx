import type { MotionQuestion } from '@/types/full-motion.types'
import type { Question } from '@/types/question.types'
import { TravelQuestionText } from './components/text'
import { TravelQuestionForm } from './components/form'

type Props = {
  question: MotionQuestion
  flowNumber: number
  configuredQuestion?: Question
  editing: boolean
  selectedAnswer: string
  isLastStep: boolean
  onAnswer: (questionId: string, answerId: string) => void
  onBack: () => void
  onNext: () => void
}

export function FullMotionQ4({
  question,
  flowNumber,
  configuredQuestion,
  editing,
  selectedAnswer,
  isLastStep,
  onAnswer,
  onBack,
  onNext,
}: Props) {
  return (
    <article className="fm-question-step-motion fm-q4-sheet fm-question-step-motion--travel">
      <div className="fm-question-step-background" aria-hidden="true">
        <img className="fm-question-step-paper" src="/q2-5/to-giay-kem.png" alt="" />
        <img className="fm-question-step-aircon-wind" src="/q2-5/may-lanh-gio.png" alt="" />
      </div>
      <div className="fm-question-step-content">
        <TravelQuestionText question={question} flowNumber={flowNumber} />
        <TravelQuestionForm
          question={question}
          configuredQuestion={configuredQuestion}
          editing={editing}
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
