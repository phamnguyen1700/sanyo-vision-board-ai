import { useMemo } from 'react'
import { useQuestions } from '@/hooks/questions'
import { topics } from '@/lib/vision-topics'
import type { Question } from '@/types/question.types'

const decorations = [
  { color: 'coral', pin: 'do', tape: 'ke-vang' },
  { color: 'blue', pin: 'xanh', tape: 'soc-xanh' },
  { color: 'yellow', pin: 'vang', tape: 'cham-tim' },
]

export function useMotionQuestions(enabled: boolean) {
  const query = useQuestions(enabled)
  const ordered = useMemo(() =>
    [...(query.data?.items ?? [])].sort((a, b) => a.sortOrder - b.sortOrder)
      .map(q => ({ ...q, answers: [...q.answers].sort((a, b) => a.sortOrder - b.sortOrder) })), [query.data])
  const vibes = (ordered[0]?.answers ?? []).map((answer, i) => ({
    ...decorations[i % decorations.length], id: answer.value, note: answer.content,
    image: answer.imageUrl || '',
  }))
  const questions = ordered.slice(1, 5).map((question, i) => ({
    id: topics[i + 1].id, title: question.content, number: String(i + 2), subtitle: '',
    answers: question.answers.map(answer => ({ id: answer.value, label: answer.content, detail: '', emoji: '' })),
  }))
  const ready = !!vibes.length && questions.length === 4 &&
    ordered.slice(1, 5).every(question => question.answers.length || question.allowCustomAnswer)
  return { ordered, questions, vibes, ready, loading: query.isFetching, retry: query.refetch }
}
