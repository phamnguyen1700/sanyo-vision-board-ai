import { endpoints } from '@/config/endpoints.config'
import { apiClient } from '@/lib/api/client'
import type { AdminPlayerListQuery, AdminPlayerListResponse, AdminPlayerStatsResponse } from '@/types/admin-player.types'

function toQueryString(query: AdminPlayerListQuery = {}) {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value))
  })
  const queryString = params.toString()
  return queryString ? `?${queryString}` : ''
}

export const adminPlayersService = {
  stats: async (signal?: AbortSignal) => {
    const response = await apiClient.get<AdminPlayerStatsResponse>(endpoints.adminPlayers.stats, signal ? { signal } : undefined)
    return response.data
  },
  list: async (query?: AdminPlayerListQuery, signal?: AbortSignal) => {
    const { search, ...params } = query ?? {}
    const suffix = toQueryString(params)
    const response = search
      ? await apiClient.post<AdminPlayerListResponse>(endpoints.adminPlayers.search + suffix, { search }, { signal })
      : await apiClient.get<AdminPlayerListResponse>(endpoints.adminPlayers.list + suffix, { signal })
    return response.data
  },
}
