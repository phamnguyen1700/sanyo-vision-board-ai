import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CommonButton } from '@/components/common/button'
import { FullMotionReviewText } from './components/text'
import { FullMotionReviewQuestion1 } from './components/question-1'
import { FullMotionReviewQuestion2 } from './components/question-2'
import { FullMotionReviewQuestion3 } from './components/question-3'
import { FullMotionReviewQuestion4 } from './components/question-4'
import { FullMotionReviewQuestion5 } from './components/question-5'
import type { MotionQuestion, VibeCard } from '@/types/full-motion.types'

type Props = {
  active?: boolean
  vibe?: VibeCard
  vibeIndex?: number
  onEdit?: (index: number) => void
  onBack: () => void
  onManifest: () => void
  answers: Record<string, string>
  questions: MotionQuestion[]
}

export function FullMotionReview({ active = false, vibe, vibeIndex = 0, answers, questions, onEdit = () => {}, onBack, onManifest }: Props) {
  const wasActive = useRef(active)
  const [entryPhase, setEntryPhase] = useState<'hidden' | 'entering' | 'idle'>(
    active ? 'entering' : 'hidden',
  )

  useEffect(() => {
    if (!active) {
      wasActive.current = false
      setEntryPhase('hidden')
      return
    }

    if (!wasActive.current) setEntryPhase('entering')
    wasActive.current = true

    const timer = window.setTimeout(() => setEntryPhase('idle'), 1900)
    return () => window.clearTimeout(timer)
  }, [active])

  const careerQuestion = questions.find((question) => question.id === 'career')
  const relationshipQuestion = questions.find((question) => question.id === 'relationships')
  const travelQuestion = questions.find((question) => question.id === 'travel')
  const learningQuestion = questions.find((question) => question.id === 'learning')

  return (
    <section className="fm-review" aria-labelledby="fm-review-title">
      <div className={`fm-review-frame fm-review-frame--${entryPhase}`}>
        <img className="fm-review-cover" src="/review/bia.png" alt="" aria-hidden="true" />
        <img className="fm-review-red-liner" src="/review/giay-lot-do.png" alt="" aria-hidden="true" />
        <img className="fm-review-paper" src="/review/giay-vo-trang-doc.png" alt="" aria-hidden="true" />
        <div className="fm-review-content">
          <div className="fm-review-q1-position">
              <FullMotionReviewQuestion1 item={vibe} slotIndex={vibeIndex} />
            <button type="button" className="fm-edit" onClick={() => onEdit(0)} aria-label="Chỉnh sửa câu 1">Sửa</button>
          </div>
          <div className="fm-review-q2-position">
            <FullMotionReviewQuestion2
              question={careerQuestion}
              selectedAnswer={answers.career ?? ''}
            />
            <button type="button" className="fm-edit" onClick={() => onEdit(1)} aria-label="Chỉnh sửa câu 2">Sửa</button>
          </div>
          <div className="fm-review-q3-position">
            <FullMotionReviewQuestion3
              question={relationshipQuestion}
              selectedAnswer={answers.relationships ?? ''}
            />
            <button type="button" className="fm-edit" onClick={() => onEdit(2)} aria-label="Chỉnh sửa câu 3">Sửa</button>
          </div>
          <div className="fm-review-q4-position">
            <FullMotionReviewQuestion4
              question={travelQuestion}
              selectedAnswer={answers.travel ?? ''}
            />
            <button type="button" className="fm-edit" onClick={() => onEdit(3)} aria-label="Chỉnh sửa câu 4">Sửa</button>
          </div>
          <div className="fm-review-q5-position">
            <FullMotionReviewQuestion5
              question={learningQuestion}
              selectedAnswer={answers.learning ?? ''}
            />
            <button type="button" className="fm-edit" onClick={() => onEdit(4)} aria-label="Chỉnh sửa câu 5">Sửa</button>
          </div>
          <div className="fm-review-text-position">
            <FullMotionReviewText />
            <div className="fm-review-actions">
              <CommonButton onClick={onBack} variant="outline" icon={<ArrowLeft />} iconPosition="start">Quay lại</CommonButton>
              <CommonButton className="fm-review-manifest-button" onClick={onManifest} variant="primary" icon={<ArrowRight />}>Manifest Vision Board của tôi</CommonButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
