export type VisionBoardPresignResponse = {
  shareId: string
  uploadUrl: string
  publicUrl: string
  objectKey: string
  method: 'PUT' | string
  headers: Record<string, string>
  expiresIn: number
}

export type VisionBoardShareResponse = {
  shareId: string
  imageUrl: string
}
