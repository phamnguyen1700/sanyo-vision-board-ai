import type { ComponentType, RefObject } from 'react'
import type { MotionQuestion } from '@/types/full-motion.types'
import type { Question } from '@/types/question.types'
import { FullMotionQ2 } from './q2'
import { FullMotionQ3 } from './q3'
import { FullMotionQ4 } from './q4'
import { FullMotionQ5 } from './q5'

type Props = {
  questions: MotionQuestion[]
  answers: Record<string, string>
  questionsConfig: Question[]
  editing: boolean
  activeIndex: number
  stackRef: RefObject<HTMLDivElement | null>
  onAnswer: (questionId: string, answerId: string) => void
  onBack: () => void
  onNext: () => void
}

type QuestionProps = {
  question: MotionQuestion
  flowNumber: number
  configuredQuestion?: Question
  selectedAnswer: string
  isLastStep: boolean
  onAnswer: (questionId: string, answerId: string) => void
  onBack: () => void
  onNext: () => void
  editing: boolean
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

export function FullMotionQ2ToQ5({ questions, answers, questionsConfig, editing, activeIndex, stackRef, onAnswer, onBack, onNext }: Props) {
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
                configuredQuestion={questionsConfig[LEGACY_QUESTION_INDEX[question.id]]}
                editing={editing}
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
