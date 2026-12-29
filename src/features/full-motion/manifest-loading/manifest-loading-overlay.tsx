'use client'

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { gsap } from 'gsap'
import { Volume2, VolumeX } from 'lucide-react'

export type ManifestLoadingOverlayHandle = {
  play: () => Promise<void>
}

type Props = {
  visible: boolean
  desktopVideoUrl: string
  mobileVideoUrl?: string
  onEnded: () => void
}

export const ManifestLoadingOverlay = forwardRef<ManifestLoadingOverlayHandle, Props>(
  function ManifestLoadingOverlay(
    { visible, desktopVideoUrl, mobileVideoUrl = '', onEnded },
    ref,
  ) {
    const overlay = useRef<HTMLDivElement>(null)
    const frame = useRef<HTMLDivElement>(null)
    const video = useRef<HTMLVideoElement>(null)
    const [videoUrl, setVideoUrl] = useState(desktopVideoUrl)
    const [muted, setMuted] = useState(false)
    const [progress, setProgress] = useState(0)

    useImperativeHandle(ref, () => ({
      play: async () => {
        if (!video.current || !videoUrl) return
        await video.current.play()
      },
    }), [videoUrl])

    useEffect(() => {
      const isMobile = window.matchMedia('(max-width: 720px)').matches
      setVideoUrl(isMobile && mobileVideoUrl ? mobileVideoUrl : desktopVideoUrl)
    }, [desktopVideoUrl, mobileVideoUrl, visible])

    useEffect(() => {
      const root = overlay.current
      const media = frame.current
      if (!root || !media) return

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
    }, [visible, videoUrl])

    useEffect(() => {
      if (!visible || !videoUrl || !video.current) return
      video.current.load()
      void video.current.play().catch(() => {
        // Playback is also attempted from the manifest button gesture.
      })
    }, [visible, videoUrl])

    useEffect(() => {
      if (visible || !video.current) return
      video.current.pause()
      video.current.currentTime = 0
      setProgress(0)
    }, [visible])

    return (
      <div
        ref={overlay}
        className={`fm-manifest-loading-overlay${visible ? ' is-visible' : ''}`}
        aria-hidden={!visible}
        onContextMenu={event => event.preventDefault()}
        onWheel={event => event.preventDefault()}
      >
        {videoUrl && (
          <div className="fm-manifest-loading-media">
            <div ref={frame} className="fm-manifest-loading-video-shell">
              <video
                ref={video}
                className="fm-manifest-loading-video fm-manifest-loading-video--main"
                src={videoUrl}
                playsInline
                preload="auto"
                disablePictureInPicture
                disableRemotePlayback
                controls={false}
                draggable={false}
                onEnded={onEnded}
                onLoadedMetadata={event => {
                  const media = event.currentTarget
                  if (media.videoWidth && media.videoHeight) {
                    frame.current?.style.setProperty('--video-ratio', String(media.videoWidth / media.videoHeight))
                  }
                  setProgress(media.duration > 0 ? (media.currentTime / media.duration) * 100 : 0)
                }}
                onTimeUpdate={event => {
                  const media = event.currentTarget
                  setProgress(media.duration > 0 ? (media.currentTime / media.duration) * 100 : 0)
                }}
                onContextMenu={event => event.preventDefault()}
              />
              <div className="fm-manifest-loading-progress" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </div>
              <button
                type="button"
                className="fm-manifest-loading-mute"
                aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}
                aria-pressed={muted}
                onClick={() => {
                  const nextMuted = !muted
                  setMuted(nextMuted)
                  if (video.current) video.current.muted = nextMuted
                }}
              >
                {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              </button>
            </div>
            <p className="fm-manifest-loading-message">
              SANYO đang chuẩn bị vision board cho bạn đây, chờ tui xíu nhen!
            </p>
          </div>
        )}
      </div>
    )
  },
)
