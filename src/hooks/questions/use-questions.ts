'use client'

import { useQuery } from '@tanstack/react-query'

import { questionsService } from '@/services/questions'
import { queryKeys } from '@/lib/query/query-keys'

export function useQuestions(enabled = true) {
  return useQuery({
    enabled,
    queryKey: queryKeys.questions.list(),
    queryFn: ({ signal }) => questionsService.list(signal),
  })
}
