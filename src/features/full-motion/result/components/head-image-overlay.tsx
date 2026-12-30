import type { FaceCutoutBatchStatus } from '@/features/face-cutout/types'

type Props = {
  src: string
  status: FaceCutoutBatchStatus
  error?: string
  className?: string
  decorative?: boolean
}

export function HeadImageOverlay({ src, status, error, className = '', decorative = false }: Props) {
  if (decorative && status !== 'completed') return null

  if (status === 'completed' && src) {
    return (
      <span className={`fm-head-image-overlay ${className}`}>
        <img
          className="fm-head-image-overlay__image"
          src={src}
          alt=""
          aria-hidden="true"
        />
      </span>
    )
  }

  if (status === 'failed' || status === 'expired') {
    return <div className="fm-head-image-state fm-head-image-state--error">{error || 'Không thể xử lý ảnh.'}</div>
  }

  if (status === 'completed') {
    return <div className="fm-head-image-state">Đang tải ảnh đã xử lý...</div>
  }

  return <div className="fm-head-image-state">Đang xử lý ảnh của bạn...</div>
}
