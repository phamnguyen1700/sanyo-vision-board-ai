import { endpoints } from '@/config/endpoints.config'
import { apiClient } from '@/lib/api/client'
import type { VisionBoardPresignResponse } from '@/types/share.types'
import { env } from '@/config/env.config'

export async function shareVisionBoardImage(file: File): Promise<string> {
  const presignResponse = await apiClient.post<VisionBoardPresignResponse>(
    endpoints.share.visionBoardPresign,
    { fileSizeBytes: file.size },
  )
  const presign = presignResponse.data
  if (!presign.uploadUrl) throw new Error('Vision Board upload URL is missing')

  const uploadResponse = await fetch(presign.uploadUrl, {
    method: presign.method || 'PUT',
    headers: presign.headers,
    body: file,
  })

  if (!uploadResponse.ok) {
    throw new Error(`Vision Board upload failed (${uploadResponse.status})`)
  }

  return `${env.shareBaseUrl}/${presign.shareId}`
}
