import { useRef } from 'react'
import { drawOutlinedHead } from '../outlined-head'
import type { HeadJobStatus } from '@/types/head-extraction.types'

type Props = {
  src: string
  status: HeadJobStatus
  error?: string
  className?: string
  decorative?: boolean
}

export function HeadImageOverlay({ src, status, error, className = '', decorative = false }: Props) {
  const preview = useRef<HTMLCanvasElement>(null)
  if (decorative && status !== 'completed') return null

  if (status === 'completed' && src) {
    return (
      <span className={`fm-head-image-overlay ${className}`}>
        <img
          className="fm-head-image-overlay__image"
          src={src}
          alt=""
          aria-hidden="true"
          style={{ opacity: 0 }}
          onLoad={({ currentTarget: image }) => {
            const canvas = preview.current
            if (!canvas) return
            const scale = 512 / Math.max(image.naturalWidth, image.naturalHeight)
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
            drawOutlinedHead(canvas, image)
          }}
        />
        <canvas
          key={src}
          ref={preview}
          className="fm-head-image-overlay__image"
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0 }}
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
