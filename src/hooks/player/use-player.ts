'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query/query-keys'
import { playerService } from '@/services/player'
import type { PlayerCustomImageGenerateRequest } from '@/types/player.types'

export function useCreatePlayerDraft() {
  return useMutation({ mutationFn: playerService.createDraft, gcTime: 0 })
}

export function useUpdatePlayerProfile() {
  return useMutation({ mutationFn: playerService.updateProfile, gcTime: 0 })
}

export function useUpsertPlayerAnswer() {
  return useMutation({
    mutationFn: ({ playerId, questionCode, ...payload }: { playerId: string; questionCode: string } & Parameters<typeof playerService.upsertAnswer>[2]) =>
      playerService.upsertAnswer(playerId, questionCode, payload),
  })
}

export function useGenerateCustomPlayerImage() {
  return useMutation({
    mutationFn: ({ playerId, ...payload }: { playerId: string } & Parameters<typeof playerService.generateCustomImage>[1]) =>
      playerService.generateCustomImage(playerId, payload),
  })
}

export function useFinalizePlayerManifest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ playerId, ...payload }: { playerId: string } & Parameters<typeof playerService.finalize>[1]) =>
      playerService.finalize(playerId, payload),
    onSuccess: async (player) => {
      const detailKey = queryKeys.player.detail(player.id)
      await queryClient.cancelQueries({ queryKey: detailKey })
      queryClient.setQueryData(detailKey, player)
      void queryClient.invalidateQueries({ queryKey: queryKeys.player.imageQueue(player.id) })
    },
  })
}

export function usePlayerImageQueue(playerId?: string) {
  return useQuery({
    queryKey: queryKeys.player.imageQueue(playerId || 'empty'),
    queryFn: ({ signal }) => playerService.getImageQueue(playerId!, signal),
    enabled: Boolean(playerId),
    refetchInterval: (query) => query.state.data?.some((image) => image.status === 'queued' || image.status === 'processing') ? 5000 : false,
  })
}

export function usePlayerResult(playerId?: string) {
  return useQuery({
    queryKey: queryKeys.player.detail(playerId || 'empty'),
    queryFn: ({ signal }) => playerService.get(playerId!, signal),
    enabled: Boolean(playerId),
    refetchInterval: (query) => {
      const images = query.state.data?.images ?? []
      const generatedImages = images.filter((image) =>
        ['Q2', 'Q3', 'Q4', 'Q5'].includes(image.questionCode),
      )
      const imageGenerationFinished =
        generatedImages.length === 4 &&
        generatedImages.every((image) => image.status === 'completed' || image.status === 'failed')
      return imageGenerationFinished ? false : 10000
    },
  })
}

export function useGeneratePlayerImage() {
  return useMutation({
    mutationFn: ({ playerId, ...payload }: PlayerCustomImageGenerateRequest & { playerId: string }) =>
      playerService.generateImage(playerId, payload),
  })
}
