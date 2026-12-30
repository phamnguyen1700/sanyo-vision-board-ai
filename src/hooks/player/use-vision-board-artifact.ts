'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { isApiErrorCode } from '@/lib/api/errors'
import { playerService } from '@/services/player'
import type { PlayerVisionBoard } from '@/types/share.types'

export type VisionBoardArtifactStatus =
  | 'idle'
  | 'composing'
  | 'uploading'
  | 'ready'
  | 'failed'

type Options = {
  playerId?: string
  existing?: PlayerVisionBoard | null
  enabled: boolean
  canCompose: boolean
  compose: () => Promise<File>
}

export function useVisionBoardArtifact({
  playerId,
  existing,
  enabled,
  canCompose,
  compose,
}: Options) {
  const [status, setStatus] = useState<VisionBoardArtifactStatus>('idle')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [shareId, setShareId] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [retryToken, setRetryToken] = useState(0)
  const localUrl = useRef<string | null>(null)

  useEffect(() => () => {
    if (localUrl.current) URL.revokeObjectURL(localUrl.current)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function run() {
      // An uploaded composite is the source of truth after a reload. Head
      // extraction blobs live only in memory, so reuse the persisted URL.
      if (existing?.status === 'uploaded' && existing.imageUrl) {
        setStatus('ready')
        setImageUrl(existing.imageUrl)
        setShareId(existing.shareId || null)
        setFile(null)
        setError(null)
        return
      }
      if (!enabled) return

      try {
        // A reload can happen after the R2 PUT but before the original
        // complete call. Complete is idempotent on the API, so recover the
        // existing upload before attempting to compose a new board.
        if (existing?.status === 'pending' && playerId && existing.shareId) {
          setStatus('uploading')
          setError(null)
          try {
            const completed = await playerService.completeVisionBoard(playerId, {
              shareId: existing.shareId,
            })
            if (cancelled) return
            setImageUrl(completed.imageUrl)
            setShareId(completed.shareId)
            setFile(null)
            setStatus('ready')
            return
          } catch (cause) {
            if (!isApiErrorCode(cause, 'VISION_BOARD_UPLOAD_MISSING')) throw cause
            if (cancelled) return
            if (!canCompose) throw new Error('Ảnh chân dung chưa được lưu. Bạn có thể chơi lại để tạo Vision Board.')
          }
        }

        if (!canCompose) return
        setStatus('composing')
        setError(null)
        const composed = await compose()
        if (cancelled) return
        setFile(composed)

        if (!playerId) {
          if (localUrl.current) URL.revokeObjectURL(localUrl.current)
          localUrl.current = URL.createObjectURL(composed)
          setImageUrl(localUrl.current)
          setShareId(null)
          setStatus('ready')
          return
        }

        setStatus('uploading')
        const presign = await playerService.presignVisionBoard(playerId, composed.size)
        if (cancelled) return

        if (presign.uploadUrl) {
          const uploadResponse = await fetch(presign.uploadUrl, {
            method: presign.method || 'PUT',
            headers: presign.headers,
            body: composed,
          })
          if (!uploadResponse.ok) {
            throw new Error(`Vision Board upload failed (${uploadResponse.status})`)
          }

          const completed = await playerService.completeVisionBoard(playerId, {
            shareId: presign.shareId,
          })
          if (cancelled) return
          setImageUrl(completed.imageUrl)
          setShareId(completed.shareId)
        } else {
          setImageUrl(presign.publicUrl)
          setShareId(presign.shareId)
        }
        setStatus('ready')
      } catch (cause) {
        if (cancelled) return
        setStatus('failed')
        setError(cause instanceof Error ? cause.message : 'Unable to save Vision Board.')
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [canCompose, compose, enabled, existing, playerId, retryToken])

  const retry = useCallback(() => {
    setStatus('idle')
    setRetryToken(value => value + 1)
  }, [])

  return {
    status,
    imageUrl,
    shareId,
    file,
    error,
    imageReady: status === 'ready' && Boolean(imageUrl),
    isReady: status === 'ready' && Boolean(imageUrl) && (!playerId || Boolean(shareId)),
    isBusy: status === 'composing' || status === 'uploading',
    retry,
  }
}
