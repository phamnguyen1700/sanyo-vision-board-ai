import { useState } from 'react'

export type ImageSlot = {
  src?: string | null
  loading: boolean
  retry: () => void
}

export function ResultImage({ slot, className }: { slot: ImageSlot; className?: string }) {
  const [failed, setFailed] = useState<string>()
  const [loaded, setLoaded] = useState<string>()
  const { src, loading, retry } = slot
  const error = !loading && (!src || failed === src)
  return (
    <>
      {src && !error && <img src={src} className={className} alt="" data-result-photo=""
        onLoad={() => setLoaded(src)} onError={() => setFailed(src)} />}
      {error ? <button className="fm-image-state" type="button" onClick={() => {
        setFailed(undefined)
        setLoaded(undefined)
        retry()
      }}>Chưa tải được ảnh · Thử lại</button> :
        (!src || loaded !== src) && <span className="fm-image-state" role="status">Đang tải ảnh…</span>}
    </>
  )
}
