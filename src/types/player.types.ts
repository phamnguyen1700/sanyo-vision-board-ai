export type PlayerManifestAnswerInput = {
  questionCode: string
  values: string[]
  customText?: string
}

export type PlayerManifestRequest = {
  name: string
  phone: string
  gender: string
  dataUsageConsent: boolean
  marketingConsent: boolean
  answers: PlayerManifestAnswerInput[]
}

import type { PlayerVisionBoard } from '@/types/share.types'

export type PlayerDraftRequest = Omit<PlayerManifestRequest, 'answers'>

export type PlayerDraftResponse = {
  id: string
  status: 'draft' | string
}

export type PlayerAnswerUpsertRequest = {
  values: string[]
  customText?: string
}

export type PlayerManifestFinalizeRequest = {
  answers: PlayerManifestAnswerInput[]
}

export type PlayerCustomImageRequest = {
  questionCode: string
  customText: string
}

export type PlayerAnswerResponse = {
  questionCode: string
  answerValue: string | null
  customText: string | null
}

export type PlayerImageResponse = {
  questionCode: string
  answerId: string | null
  imageKey: string | null
  imageUrl: string | null
  status?: 'queued' | 'processing' | 'completed' | 'failed'
  errorMessage?: string | null
}

export type PlayerResponse = {
  id: string
  name: string
  gender: string
  dataUsageConsent: boolean
  marketingConsent: boolean
  status?: 'draft' | 'completed' | string
  createdAt: string
  answers: PlayerAnswerResponse[]
  images: PlayerImageResponse[]
  visionBoard?: PlayerVisionBoard | null
}

export type PlayerCustomImageGenerateRequest = {
  questionCode: string
}

export type PlayerImageGenerationStatus = 'loading' | 'loaded' | 'error'

export type PlayerImageQueueItem = {
  questionCode: string
  status: NonNullable<PlayerImageResponse['status']>
  queuePosition: number | null
  estimatedWaitSeconds: number | null
}
