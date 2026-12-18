import { endpoints } from '@/config/endpoints.config'
import { apiClient } from '@/lib/api/client'
import type {
  PlayerAnswerUpsertRequest,
  PlayerCustomImageGenerateRequest,
  PlayerCustomImageRequest,
  PlayerDraftRequest,
  PlayerDraftResponse,
  PlayerImageQueueItem,
  PlayerImageResponse,
  PlayerManifestFinalizeRequest,
  PlayerManifestRequest,
  PlayerProfileUpdateRequest,
  PlayerResponse,
} from '@/types/player.types'

export const playerService = {
  createDraft: async (payload: PlayerDraftRequest) => {
    const response = await apiClient.post<PlayerDraftResponse>(endpoints.players.draft, payload)
    return response.data
  },
  updateProfile: async (playerId: string, payload: PlayerProfileUpdateRequest) => {
    const response = await apiClient.patch<PlayerResponse>(endpoints.players.profile(playerId), payload)
    return response.data
  },
  upsertAnswer: async (playerId: string, questionCode: string, payload: PlayerAnswerUpsertRequest) => {
    const response = await apiClient.put(endpoints.players.answer(playerId, questionCode), payload)
    return response.data
  },
  finalize: async (playerId: string, payload: PlayerManifestFinalizeRequest) => {
    const response = await apiClient.post<PlayerResponse>(endpoints.players.finalize(playerId), payload)
    return response.data
  },
  manifest: async (payload: PlayerManifestRequest) => {
    const response = await apiClient.post<PlayerResponse>(endpoints.players.manifest, payload)
    return response.data
  },
  get: async (playerId: string, signal?: AbortSignal) => {
    const response = await apiClient.get<PlayerResponse>(
      endpoints.players.detail(playerId),
      signal ? { signal } : undefined,
    )
    return response.data
  },
  getImageQueue: async (playerId: string, signal?: AbortSignal) => {
    const response = await apiClient.get<PlayerImageQueueItem[]>(
      endpoints.players.imageQueue(playerId), signal ? { signal } : undefined,
    )
    return response.data
  },
  generateImage: async (playerId: string, payload: PlayerCustomImageGenerateRequest) => {
    const response = await apiClient.post<PlayerImageResponse>(
      endpoints.players.generateImage(playerId),
      payload,
    )
    return response.data
  },
  generateCustomImage: async (playerId: string, payload: PlayerCustomImageRequest) => {
    const response = await apiClient.post<PlayerImageResponse>(
      endpoints.players.customImage(playerId),
      payload,
    )
    return response.data
  },
}
