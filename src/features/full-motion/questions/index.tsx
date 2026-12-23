'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { MotionQuestion } from '@/types/full-motion.types'
import type { Question } from '@/types/question.types'
import { FullMotionQ2ToQ5 } from './q2-5'


type Props = {
  inactive: boolean
  error: string
  onNext: () => void
  onBack: () => void
  questions: MotionQuestion[]
  answers: Record<string, string>
  questionsConfig: Question[]
  editing: boolean
  onAnswer: (questionId: string, answerId: string) => void
}

const anchors = ['questions', 'q3', 'q4', 'q5']

export function FullMotionQuestions({ inactive, error, questions, answers, questionsConfig, editing, onAnswer, onNext, onBack }: Props) {
  const steps = questions.slice(0, anchors.length)
  const [stepIndex, setStepIndex] = useState(0)
  const trackRef = useRef<HTMLElement>(null)
  const stackRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const track = trackRef.current
    const viewport = track?.parentElement
    const stack = stackRef.current
    if (!track || !viewport || !stack) return

    const cards = stack.querySelectorAll<HTMLElement>('.fm-question-stack-item')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      const height = viewport.clientHeight
      if (!height) return
      const progress = Math.max(0, Math.min(cards.length - 1, (viewport.scrollTop - track.offsetTop) / height))
      const active = Math.round(progress)
      const scale = stack.getBoundingClientRect().width / stack.offsetWidth || 1
      const distance = Math.max(1200, height / scale + 320)
      cards.forEach((card, index) => {
        const remaining = Math.min(1, Math.max(0, index - (reduced.matches ? active : progress)))
        card.style.setProperty('--fm-sheet-y', `${remaining * distance}px`)
      })
      setStepIndex(active)
    }

    const observer = new ResizeObserver(sync)
    observer.observe(viewport)
    viewport.addEventListener('scroll', sync, { passive: true })
    reduced.addEventListener('change', sync)
    sync()
    return () => {
      observer.disconnect()
      viewport.removeEventListener('scroll', sync)
      reduced.removeEventListener('change', sync)
    }
  }, [])

  return (
    <section inert={inactive} className="fm-question-scroll-track" ref={trackRef} aria-label="Câu hỏi về vision board">
      <div className="fm-question-stops" aria-hidden="true">
        {anchors.map((id) => <div key={id} id={id} />)}
      </div>
      <div className="fm-question-scroll-stage">
        <div className="fm-grid">
          {error && <p className="fm-question-error" role="alert">{error}</p>}
          <FullMotionQ2ToQ5
            questions={steps}
            answers={answers}
            questionsConfig={questionsConfig}
            editing={editing}
            activeIndex={stepIndex}
            stackRef={stackRef}
            onAnswer={onAnswer}
            onBack={onBack}
            onNext={onNext}
          />
        </div>
      </div>
    </section>
  )
}
