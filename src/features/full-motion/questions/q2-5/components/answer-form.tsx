import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, Plus } from 'lucide-react'
import { useFullMotionStore } from '@/stores/full-motion.store'
import { CommonButton } from '@/components/common/button'

import { CareerChoiceInput } from '@/features/journey/questions/q5/components/career-choice-input'
import { LearningChoiceInput } from '@/features/journey/questions/q3/components/learning-choice-input'
import { TravelChoiceCircle } from '@/features/journey/questions/q4/components/travel-choice-circle'
import type { MotionQuestion } from '../../../types'
import type { JourneyQuestion } from '@/types/journey-question.types'

type AnswerOption = {
  value: string
  label: string
}

type Props = {
  question: MotionQuestion
  legacyQuestion?: JourneyQuestion
  selectedAnswer: string
  isLastStep: boolean
  onAnswer: (questionId: string, answerId: string) => void
  onBack: () => void
  onNext: () => void
}

export function FullMotionQuestionAnswerForm({
  question,
  legacyQuestion,
  selectedAnswer,
  isLastStep,
  onAnswer,
  onBack,
  onNext,
}: Props) {
  const editing = useFullMotionStore(state => state.session?.editingTopicId === question.id)
  const [customOpen, setCustomOpen] = useState(false)
  const answerOptions = useMemo<AnswerOption[]>(() => {
    const configuredOptions = legacyQuestion?.answers
      .filter((answer) => question.id !== 'travel' || answer.value !== 'other_destination')
      .map((answer) => ({ value: answer.value, label: answer.content })) ?? []

    return configuredOptions.length > 0
      ? configuredOptions
      : question.answers.map((answer) => ({ value: answer.id, label: answer.label }))
  }, [legacyQuestion, question])
  const allowCustomAnswer = legacyQuestion?.allowCustomAnswer ?? true
  const selectedOption = answerOptions.find((answer) => (
    answer.value === selectedAnswer || answer.label === selectedAnswer
  ))

  useEffect(() => {
    if (selectedAnswer) setCustomOpen(!selectedOption)
  }, [selectedAnswer, selectedOption])

  const selectAnswer = (value: string) => {
    setCustomOpen(false)
    onAnswer(question.id, value)
  }

  const openCustomAnswer = () => {
    setCustomOpen(true)
    onAnswer(question.id, '')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (selectedAnswer.trim()) onNext()
  }

  return (
    <form className="fm-question-step-form journey--screens" onSubmit={handleSubmit}>
      {question.id === 'relationships' ? (
        <div className="relationships-choice-grid" role="group" aria-label={question.title}>
          {answerOptions.map((answer) => (
            <button
              key={answer.value}
              type="button"
              aria-pressed={selectedAnswer === answer.value || selectedAnswer === answer.label}
              className={`choice-chip ${selectedAnswer === answer.value || selectedAnswer === answer.label ? 'is-selected' : ''}`}
              onClick={() => selectAnswer(answer.value)}
            >
              {answer.label}
              {(selectedAnswer === answer.value || selectedAnswer === answer.label) && <Check size={15} />}
            </button>
          ))}
          {allowCustomAnswer && customOpen ? (
            <label className="choice-chip relationships-choice-grid__custom is-selected">
              <Plus size={15} aria-hidden="true" />
              <input
                autoFocus
                aria-label="Cau tra loi tu chon"
                value={selectedOption ? '' : selectedAnswer}
                onChange={(event) => onAnswer(question.id, event.target.value)}
                placeholder="Tự chọn"
              />
            </label>
          ) : allowCustomAnswer ? (
            <button type="button" className="choice-chip relationships-choice-grid__add" onClick={openCustomAnswer}>
              <Plus size={15} aria-hidden="true" /> Tự chọn
            </button>
          ) : null}
        </div>
      ) : question.id === 'travel' ? (
        <div className="travel-choice-ticket" role="group" aria-label={question.title}>
          {answerOptions.map((answer, index) => {
            const isSelected = selectedAnswer === answer.value || selectedAnswer === answer.label
            return (
              <button
                key={answer.value}
                type="button"
                className={`travel-choice ${isSelected ? 'is-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => selectAnswer(answer.value)}
              >
                <span className="travel-choice__code">{String(index + 1).padStart(2, '0')}</span>
                {isSelected ? <TravelChoiceCircle>{answer.label}</TravelChoiceCircle> : <span className="travel-choice__text">{answer.label}</span>}
              </button>
            )
          })}
          {allowCustomAnswer && customOpen ? (
            <label className="travel-choice travel-choice--custom is-selected">
              <span className="travel-choice__code">{String(answerOptions.length + 1).padStart(2, '0')}</span>
              <TravelChoiceCircle className="travel-choice__custom-input" debounceValue={selectedAnswer}>
                <input
                  autoFocus
                  aria-label="Diem den tu chon"
                  value={selectedOption ? '' : selectedAnswer}
                  size={Math.max(14, selectedAnswer.length || 14)}
                  onChange={(event) => onAnswer(question.id, event.target.value)}
                  placeholder="Viết điểm đến khác"
                />
              </TravelChoiceCircle>
            </label>
          ) : allowCustomAnswer ? (
            <button type="button" className="travel-choice travel-choice--add" onClick={openCustomAnswer}>
              <span className="travel-choice__code">{String(answerOptions.length + 1).padStart(2, '0')}</span>
              <span>Viết điểm đến khác</span>
              <Plus size={17} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : (
        <div className={`learning-choice-sheet ${question.id === 'career' ? 'career-choice-sheet' : ''}`} role="group" aria-label={question.title}>
          {answerOptions.map((answer) => {
            const isSelected = selectedAnswer === answer.value || selectedAnswer === answer.label
            return (
              <button
                key={answer.value}
                type="button"
                className={`learning-choice ${isSelected ? 'is-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => selectAnswer(answer.value)}
              >
                {question.id === 'career'
                  ? <span className="career-choice__dot" aria-hidden="true" />
                  : <span className="learning-choice__mark" aria-hidden="true" />}
                <span className="learning-choice__text">{answer.label}</span>
              </button>
            )
          })}
          {allowCustomAnswer && customOpen ? (
            <label className="learning-choice learning-choice--custom is-selected">
              {question.id === 'career'
                ? <span className="career-choice__dot" aria-hidden="true" />
                : <span className="learning-choice__mark" aria-hidden="true" />}
              {question.id === 'career'
                ? <CareerChoiceInput value={selectedOption ? '' : selectedAnswer} onChange={(value) => onAnswer(question.id, value)} />
                : <LearningChoiceInput value={selectedOption ? '' : selectedAnswer} onChange={(value) => onAnswer(question.id, value)} />}
            </label>
          ) : allowCustomAnswer ? (
            <button type="button" className="learning-choice learning-choice--add" onClick={openCustomAnswer}>
              <Plus size={18} aria-hidden="true" />
              <span>Viết thêm</span>
            </button>
          ) : null}
        </div>
      )}

      <div className="fm-question-step-actions">
        <CommonButton variant="outline" type="button" onClick={onBack} icon={<ArrowLeft size={16} />} iconPosition="start">QUAY LẠI</CommonButton>
        <CommonButton variant="primary" type="submit" disabled={!selectedAnswer.trim()} icon={<ArrowRight size={16} />}>{editing ? 'Lưu và xem lại' : isLastStep ? 'Xem lại' : 'Kế TIẾP'}</CommonButton>
      </div>
    </form>
  )
}

