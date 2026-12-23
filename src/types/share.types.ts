export type VisionBoardPresignResponse = {
  uploadUrl: string
  publicUrl: string
  objectKey: string
  method: 'PUT' | string
  headers: Record<string, string>
  expiresIn: number
}
