'use client'

import { useMutation, useQuery } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query/query-keys'
import { playerService } from '@/services/journey'
import type { PlayerCustomImageGenerateRequest, PlayerManifestRequest } from '@/types/player.types'

export function useManifestPlayer() {
  return useMutation({
    mutationFn: (payload: PlayerManifestRequest) => playerService.manifest(payload),
  })
}

export function useCreatePlayerDraft() {
  return useMutation({ mutationFn: playerService.createDraft })
}

export function useUpdatePlayerProfile() {
  return useMutation({
    mutationFn: ({ playerId, ...payload }: { playerId: string } & Parameters<typeof playerService.updateProfile>[1]) =>
      playerService.updateProfile(playerId, payload),
  })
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
  return useMutation({
    mutationFn: ({ playerId, ...payload }: { playerId: string } & Parameters<typeof playerService.finalize>[1]) =>
      playerService.finalize(playerId, payload),
  })
}

export function usePlayerImageQueue(playerId?: string) {
  return useQuery({
    queryKey: ['player-image-queue', playerId || 'empty'],
    queryFn: ({ signal }) => playerService.getImageQueue(playerId!, signal),
    enabled: Boolean(playerId),
    refetchInterval: (query) => query.state.data?.some((image) => image.status === 'queued' || image.status === 'processing') ? 5000 : false,
  })
}

export function usePlayerResult(playerId?: string) {
  return useQuery({
    queryKey: queryKeys.journey.player(playerId || 'empty'),
    queryFn: ({ signal }) => playerService.get(playerId!, signal),
    enabled: Boolean(playerId),
    refetchInterval: (query) => {
      const images = query.state.data?.images ?? []
      return images.length < 5 || images.some((image) => image.status === 'processing' || image.status === 'queued')
        ? 10000
        : false
    },
  })
}

export function useGeneratePlayerImage() {
  return useMutation({
    mutationFn: ({ playerId, ...payload }: PlayerCustomImageGenerateRequest & { playerId: string }) =>
      playerService.generateImage(playerId, payload),
  })
}
