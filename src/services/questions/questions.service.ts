import { endpoints } from '@/config/endpoints.config'
import { apiClient } from '@/lib/api/client'
import type { QuestionsResponse } from '@/types/question.types'

export const questionsService = {
  list: async (signal?: AbortSignal) => {
    const response = await apiClient.get<QuestionsResponse>(
      endpoints.publicQuestions.public,
      signal ? { signal } : undefined,
    )
    return response.data
  },
}
