export type PlayerManifestAnswerInput = {
  questionCode: string
  values: string[]
  customText?: string
}

export type PlayerManifestRequest = {
  name: string
  gender: string
  phone: string
  marketingConsent: boolean
  dataUsageConsent: boolean
  answers: PlayerManifestAnswerInput[]
}

export type PlayerDraftRequest = Omit<PlayerManifestRequest, 'answers'>

export type PlayerDraftResponse = {
  id: string
  status: 'draft' | string
}

export type PlayerProfileUpdateRequest = Partial<PlayerDraftRequest>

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
  phone: string
  marketingConsent: boolean
  dataUsageConsent: boolean
  status?: 'draft' | 'completed' | string
  createdAt: string
  answers: PlayerAnswerResponse[]
  images: PlayerImageResponse[]
}

export type PlayerCustomImageGenerateRequest = {
  questionCode: string
}

export type PlayerImageGenerationStatus = 'loading' | 'loaded' | 'error'

export type PlayerImageQueueItem = {
  questionCode: string
  status: string
  queuePosition: number | null
  estimatedWaitSeconds: number | null
}
