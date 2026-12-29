import { useState } from 'react'
import { LoadingSuccessOverlay } from '@/components/common/loading-success-overlay'
import type { PlayerImageResponse } from '@/types/player.types'

export type ImageSlot = {
  src?: string | null
  loading: boolean
  status?: PlayerImageResponse['status']
  failed?: boolean
  queuePosition?: number | null
  estimatedWaitSeconds?: number | null
  retry: () => void
}

export function ResultImage({ slot, className }: { slot: ImageSlot; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const [loadedSrc, setLoadedSrc] = useState<string>()
  const { src, loading, retry } = slot
  const error = Boolean(slot.failed || (src && failedSrc === src))
  const waiting = loading || (!src && !error) || Boolean(src && loadedSrc !== src && !error)
  const remainingWait = slot.estimatedWaitSeconds === null || slot.estimatedWaitSeconds === undefined
    ? null
    : Math.max(0, slot.estimatedWaitSeconds)

  return (
    <>
      {src && !error && (
        <img src={src} className={className} alt="" data-result-photo=""
          onLoad={() => setLoadedSrc(src)} onError={() => setFailedSrc(src)} />
      )}
      {waiting ? (
        <div className="fm-image-loading" role="status">
          <LoadingSuccessOverlay status="loading" label="Đang tải ảnh" />
          {slot.status === 'queued' && (slot.queuePosition !== null || remainingWait !== null) && (
            <span className="fm-image-queue-status">
              <span>Đang xếp hàng</span>
              {slot.queuePosition !== null && slot.queuePosition !== undefined && <span>Vị trí {slot.queuePosition}</span>}
              {remainingWait !== null && <span>Còn khoảng {formatWait(remainingWait)}</span>}
            </span>
          )}
          {slot.status === 'processing' && (
            <span className="fm-image-queue-status">Đang tạo ảnh</span>
          )}
        </div>
      ) : error ? (
        <button className="fm-image-state" type="button" onClick={() => {
          setFailedSrc(undefined)
          setLoadedSrc(undefined)
          retry()
        }}>
          Chưa tải được ảnh · Thử lại
        </button>
      ) : (
        src && loadedSrc !== src && <span className="fm-image-state" role="status">Đang tải ảnh…</span>
      )}
    </>
  )
}

function formatWait(seconds: number) {
  if (seconds >= 3600) return `${Math.ceil(seconds / 3600)} giờ`
  if (seconds >= 60) return `${Math.ceil(seconds / 60)} phút`
  return `${Math.ceil(seconds)} giây`
}
