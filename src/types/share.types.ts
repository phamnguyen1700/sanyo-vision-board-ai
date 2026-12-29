export type VisionBoardPresignResponse = {
  shareId: string
  uploadUrl: string | null
  publicUrl: string
  objectKey: string
  method: 'PUT' | string | null
  headers: Record<string, string>
  expiresIn: number
}

export type PlayerVisionBoard = {
  shareId: string
  imageUrl: string
  status: 'pending' | 'uploaded' | 'failed' | string
  uploadedAt?: string | null
}

export type PlayerVisionBoardPresignResponse = VisionBoardPresignResponse & {
  status: string
}

export type PlayerVisionBoardCompleteRequest = {
  shareId: string
}

export type VisionBoardShareResponse = {
  shareId: string
  imageUrl: string
}
