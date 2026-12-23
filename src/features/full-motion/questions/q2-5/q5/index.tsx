import type { MotionQuestion } from '@/types/full-motion.types'
import type { Question } from '@/types/question.types'
import { LearningQuestionText } from './components/text'
import { LearningQuestionForm } from './components/form'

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

export function FullMotionQ5({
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
    <article className="fm-question-step-motion fm-q5-sheet fm-question-step-motion--learning">
      <div className="fm-question-step-background" aria-hidden="true">
        <img className="fm-question-step-paper" src="/q2-5/to-giay-kem.png" alt="" />
        <img className="fm-question-step-aircon-wind" src="/q2-5/may-lanh-gio.png" alt="" />
      </div>
      <div className="fm-question-step-content">
        <LearningQuestionText question={question} flowNumber={flowNumber} />
        <LearningQuestionForm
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
