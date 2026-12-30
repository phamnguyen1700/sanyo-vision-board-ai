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
  dataUrl: string
  metrics: FaceCutoutMetrics
}

export type VisionImageSource = HTMLImageElement | HTMLCanvasElement

export interface VisionModule {
  FilesetResolver: {
    forVisionTasks: (wasmPath: string) => Promise<unknown>
  }
  ImageSegmenter: {
    createFromOptions: (vision: unknown, options: unknown) => Promise<ImageSegmenterInstance>
  }
}

export interface ImageSegmenterResult {
  categoryMask?: {
    width: number
    height: number
    getAsUint8Array: () => Uint8Array
    close?: () => void
  }
}

export interface ImageSegmenterInstance {
  segment: (
    image: VisionImageSource,
    callback: (result: ImageSegmenterResult) => void,
  ) => void
  close?: () => void
}
