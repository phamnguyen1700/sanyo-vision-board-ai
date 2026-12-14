import { useMemo } from 'react'
import { useJourneyQuestions } from '@/hooks/journey'
import { topics } from '@/lib/vision-topics'
import type { JourneyQuestion } from '@/types/journey-question.types'
import { demoAnswerSets, getDemoGender } from '../demo-data'

const decorations = [
  { color: 'coral', pin: 'do', tape: 'ke-vang' },
  { color: 'blue', pin: 'xanh', tape: 'soc-xanh' },
  { color: 'yellow', pin: 'vang', tape: 'cham-tim' },
]

function demoQuestions(gender: string): JourneyQuestion[] {
  const answerSet = demoAnswerSets[getDemoGender(gender)]
  const choices = answerSet.answers
  const options = [
    [{ id: answerSet.vibe.value, label: answerSet.vibe.label }],
    ...choices.map(({ value: id, label }) => [{ id, label }]),
  ]
  return options.map((answers, i) => ({
    code: `Q${i + 1}`,
    sortOrder: i,
    content: topics[i].desc,
    type: i ? 'single_choice' : 'frame_selection',
    allowCustomAnswer: false,
    answers: answers.map((answer, sortOrder) => ({
      code: answer.id,
      content: answer.label,
      value: answer.id,
      sortOrder,
      imageUrl: i === 0 ? '/q1/vibe-demo.png' : null,
    })),
  }))
}

export function useMotionQuestions(demo: boolean, enabled: boolean, gender: string) {
  const query = useJourneyQuestions(enabled && !demo)
  const ordered = useMemo(() => demo ? demoQuestions(gender) :
    [...(query.data?.items ?? [])].sort((a, b) => a.sortOrder - b.sortOrder)
      .map(q => ({ ...q, answers: [...q.answers].sort((a, b) => a.sortOrder - b.sortOrder) })), [demo, gender, query.data])
  const vibes = (ordered[0]?.answers ?? []).map((answer, i) => ({
    ...decorations[i % decorations.length], id: answer.value, note: answer.content,
    image: answer.imageUrl || '/q1/vibe-demo.png',
  }))
  const questions = ordered.slice(1, 5).map((question, i) => ({
    id: topics[i + 1].id, title: question.content, number: String(i + 2), subtitle: '',
    answers: question.answers.map(answer => ({ id: answer.value, label: answer.content, detail: '', emoji: '' })),
  }))
  const ready = !!vibes.length && questions.length === 4 &&
    ordered.slice(1, 5).every(question => question.answers.length || question.allowCustomAnswer)
  return { ordered, questions, vibes, ready, loading: !demo && query.isFetching, retry: query.refetch }
}
