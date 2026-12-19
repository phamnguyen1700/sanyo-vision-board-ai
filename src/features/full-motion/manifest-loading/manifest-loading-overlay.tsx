'use client'

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { gsap } from 'gsap'

type LottieAnimation = {
  destroy: () => void
  addEventListener: (event: 'complete', callback: () => void) => void
}

type LottieRuntime = {
  loadAnimation: (options: {
    container: HTMLDivElement
    renderer: 'svg'
    loop: boolean
    autoplay: boolean
    path: string
  }) => LottieAnimation
}

declare global {
  interface Window {
    lottie?: LottieRuntime
  }
}

function loadLottieRuntime() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Lottie requires a browser'))
  if (window.lottie) return Promise.resolve(window.lottie)

  return new Promise<LottieRuntime>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js'
    script.async = true
    script.onload = () => window.lottie ? resolve(window.lottie) : reject(new Error('Lottie runtime unavailable'))
    script.onerror = () => reject(new Error('Lottie runtime failed to load'))
    document.head.appendChild(script)
  })
}

export type ManifestLoadingOverlayHandle = {
  play: () => Promise<void>
}

type Props = {
  visible: boolean
  videoUrl: string
  onEnded: () => void
}

export const ManifestLoadingOverlay = forwardRef<ManifestLoadingOverlayHandle, Props>(
  function ManifestLoadingOverlay({ visible, videoUrl, onEnded }, ref) {
    const overlay = useRef<HTMLDivElement>(null)
    const video = useRef<HTMLVideoElement>(null)
    const lottieContainer = useRef<HTMLDivElement>(null)
    const lottieAnimation = useRef<LottieAnimation | null>(null)
    const [phase, setPhase] = useState<'rotate' | 'manifest'>('manifest')

    useImperativeHandle(ref, () => ({
      play: async () => {
        if (!video.current || !videoUrl) return
        await video.current.play()
      },
    }), [videoUrl])

    useEffect(() => {
      const root = overlay.current
      const media = video.current
      if (!root) return

      const timeline = gsap.timeline()
      if (visible) {
        timeline
          .set(root, { autoAlpha: 0 })
          .set(media, { autoAlpha: 0, scale: 1.04, transformOrigin: '50% 50%' })
          .to(root, { autoAlpha: 1, duration: 1.2, ease: 'power2.out' })
          .to(media, { autoAlpha: 1, scale: 1, duration: 2.4, ease: 'power3.out' }, '-=0.16')
      } else {
        timeline
          .to(media, { autoAlpha: 0, scale: 1.02, duration: 0.8, ease: 'power2.in' })
          .to(root, { autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, '-=0.24')
      }

      return () => {
        timeline.kill()
      }
    }, [visible])

    useEffect(() => {
      if (!visible || !videoUrl || !video.current) return
      const isMobile = window.matchMedia('(max-width: 720px)').matches
      setPhase(isMobile ? 'rotate' : 'manifest')
    }, [visible, videoUrl])

    useEffect(() => {
      if (!visible) return
      if (phase === 'rotate') return
      if (!video.current) return
      void video.current.play().catch(() => {
        // The initial play call is made from the manifest button gesture.
        // Some browsers still reject playback until the media is ready.
      })
    }, [visible, phase])

    useEffect(() => {
      if (!visible || phase !== 'rotate' || !lottieContainer.current) return
      let cancelled = false

      void loadLottieRuntime().then(runtime => {
        if (cancelled || !lottieContainer.current) return
        lottieAnimation.current?.destroy()
        const animation = runtime.loadAnimation({
          container: lottieContainer.current,
          renderer: 'svg',
          loop: false,
          autoplay: true,
          path: '/animations/rotate-phone-white.json',
        })
        lottieAnimation.current = animation
        animation.addEventListener('complete', () => setPhase('manifest'))
      }).catch(() => setPhase('manifest'))

      return () => {
        cancelled = true
        lottieAnimation.current?.destroy()
        lottieAnimation.current = null
      }
    }, [visible, phase])

    useEffect(() => {
      if (visible || !video.current) return
      video.current.pause()
      video.current.currentTime = 0
      lottieAnimation.current?.destroy()
      lottieAnimation.current = null
    }, [visible])

    return (
      <div
        ref={overlay}
        className={`fm-manifest-loading-overlay${visible ? ' is-visible' : ''}`}
        aria-hidden={!visible}
        onContextMenu={event => event.preventDefault()}
        onWheel={event => event.preventDefault()}
      >
        <div
          ref={lottieContainer}
          className={`fm-manifest-loading-lottie${phase === 'rotate' ? '' : ' is-hidden'}`}
          aria-hidden="true"
        />
        {videoUrl && (
          <video
            ref={video}
            className={`fm-manifest-loading-video fm-manifest-loading-video--main${phase === 'manifest' ? '' : ' is-hidden'}`}
            src={videoUrl}
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            controls={false}
            draggable={false}
            onEnded={onEnded}
            onContextMenu={event => event.preventDefault()}
          />
        )}
      </div>
    )
  },
)
