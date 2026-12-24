'use client'

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

type ZoomCardProps = {
  children: ReactNode
  className?: string
  scale?: number
  compose?: (root: HTMLElement) => Promise<string>
  disableMobile?: boolean
}

type Pan = { x: number; y: number }
type FrameSize = { width: number }

export function ZoomCard({ children, className = '', scale = 1.8, compose, disableMobile = false }: ZoomCardProps) {
  const [open, setOpen] = useState(false)
  const [composing, setComposing] = useState(false)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [pan, setPan] = useState<Pan>({ x: 0, y: 0 })
  const [frameSize, setFrameSize] = useState<FrameSize | null>(null)
  const drag = useRef<{ pointerId: number; startX: number; startY: number; pan: Pan } | null>(null)

  async function openOnMobile(event: MouseEvent<HTMLDivElement>) {
    if (disableMobile || !window.matchMedia('(max-width: 720px)').matches || composing) return
    const root = event.currentTarget
    const rect = root.getBoundingClientRect()
    setComposing(true)
    try {
      const nextImageUrl = compose ? await compose(root) : null
      setFrameSize({ width: rect.width })
      setPan({ x: 0, y: 0 })
      setImageUrl(nextImageUrl)
      setOpen(true)
    } finally {
      setComposing(false)
    }
  }

  function close() {
    drag.current = null
    setOpen(false)
    if (imageUrl) URL.revokeObjectURL(imageUrl)
    setImageUrl(null)
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      pan,
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current || current.pointerId !== event.pointerId) return
    setPan({
      x: current.pan.x + event.clientX - current.startX,
      y: current.pan.y + event.clientY - current.startY,
    })
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return
    drag.current = null
    event.currentTarget.releasePointerCapture?.(event.pointerId)
  }

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.classList.add('zoom-card-open')
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('zoom-card-open')
    }
  }, [open])

  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl)
  }, [imageUrl])

  const zoomedBoard = frameSize ? (
    <div
      className={`zoom-card__content ${className}`}
      style={{
        '--zoom-card-scale': scale,
        '--zoom-card-pan-x': `${pan.x}px`,
        '--zoom-card-pan-y': `${pan.y}px`,
        '--zoom-card-width': `${frameSize.width}px`,
      } as CSSProperties}
    >
      {imageUrl ? <img className="zoom-card__image" src={imageUrl} alt="Vision Board 2027" draggable={false} /> : children}
    </div>
  ) : null

  if (open && zoomedBoard && typeof document !== 'undefined') {
    return createPortal(
      <div className="zoom-card__overlay" role="dialog" aria-modal="true" aria-label="Vision Board phóng to">
        <div
          className="zoom-card__viewport"
          onClick={event => {
            if (event.target === event.currentTarget) close()
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {zoomedBoard}
        </div>
      </div>,
      document.body,
    )
  }

  return (
    <div className={`zoom-card ${className}`} onClick={openOnMobile} role="button" tabIndex={0} aria-label="Mở Vision Board để xem lớn hơn">
      {children}
    </div>
  )
}
