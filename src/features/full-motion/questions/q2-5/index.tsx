import type { ComponentType, RefObject } from 'react'
import type { MotionQuestion } from '../../types'
import type { JourneyQuestion } from '@/types/journey-question.types'
import { FullMotionQ2 } from './q2'
import { FullMotionQ3 } from './q3'
import { FullMotionQ4 } from './q4'
import { FullMotionQ5 } from './q5'

type Props = {
  questions: MotionQuestion[]
  answers: Record<string, string>
  journeyQuestions: JourneyQuestion[]
  activeIndex: number
  stackRef: RefObject<HTMLDivElement | null>
  onAnswer: (questionId: string, answerId: string) => void
  onBack: () => void
  onNext: () => void
}

type QuestionProps = {
  question: MotionQuestion
  flowNumber: number
  legacyQuestion?: JourneyQuestion
  selectedAnswer: string
  isLastStep: boolean
  onAnswer: (questionId: string, answerId: string) => void
  onBack: () => void
  onNext: () => void
}

const LEGACY_QUESTION_INDEX: Record<string, number> = {
  career: 1,
  relationships: 2,
  travel: 3,
  learning: 4,
}

const QUESTION_COMPONENTS: Record<string, ComponentType<QuestionProps>> = {
  career: FullMotionQ2,
  relationships: FullMotionQ3,
  travel: FullMotionQ4,
  learning: FullMotionQ5,
}

export function FullMotionQ2ToQ5({ questions, answers, journeyQuestions, activeIndex, stackRef, onAnswer, onBack, onNext }: Props) {
  if (questions.length === 0) return null

  return (
    <div className="fm-question-step-viewport">
      <div className="fm-question-stack" ref={stackRef} aria-live="polite">
        {questions.map((question, index) => {
          const Question = QUESTION_COMPONENTS[question.id]
          if (!Question) return null

          const relativeIndex = index - activeIndex
          return (
            <div
              key={question.id}
              className="fm-question-stack-item"
              data-index={index}
              aria-hidden={relativeIndex !== 0}
              inert={relativeIndex !== 0 ? true : undefined}
            >
              <Question
                question={question}
                flowNumber={index + 2}
                legacyQuestion={journeyQuestions[LEGACY_QUESTION_INDEX[question.id]]}
                selectedAnswer={answers[question.id] ?? ''}
                isLastStep={index === questions.length - 1}
                onAnswer={onAnswer}
                onBack={onBack}
                onNext={onNext}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
