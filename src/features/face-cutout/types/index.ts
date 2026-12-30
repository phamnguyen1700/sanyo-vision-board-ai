export type FaceCutoutMode = 'selfie-multiclass'

export type FaceCutoutRuntime = 'GPU' | 'CPU' | 'AUTO'

export type FaceCutoutItemStatus =
  | 'idle'
  | 'queued'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'expired'

export type FaceCutoutBatchStatus = FaceCutoutItemStatus | 'submitting'

export type FaceCutoutBatchItem = {
  index: number
  status: Exclude<FaceCutoutItemStatus, 'idle'>
  error?: string
}

export interface FaceCutoutMetrics {
  durationMs: number
  imageWidth: number
  imageHeight: number
  outputWidth: number
  outputHeight: number
  runtime: FaceCutoutRuntime
}

export interface FaceCutoutResult {
  blob: Blob
  metrics: FaceCutoutMetrics
}
