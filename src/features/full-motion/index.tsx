'use client'

import { useLayoutEffect, useRef } from 'react'
import { useFullMotionStore } from '@/stores/full-motion.store'
import { FullMotionFlow } from './components/full-motion-flow'

export function FullMotion() {
  const { session, restore, demo } = useFullMotionStore()
  const pageRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    restore()
    const page = pageRef.current
    if (!page) return
    const resize = () => {
      const width = page.clientWidth
      const height = page.clientHeight
      const scale = Math.min(width / 1440, height / 990)
      page.style.setProperty('--fm-scale', String(scale))
      page.style.setProperty('--fm-header-height', `${90 * scale}px`)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(page)
    return () => observer.disconnect()
  }, [restore])

  return (
    <main className="fm-page" ref={pageRef} onClick={event => {
      if (event.target instanceof Element && event.target.closest('a[href="#top"], a[href="#info"]')) {
        event.preventDefault()
        const home = event.target.closest('a[href="#top"]')
        useFullMotionStore.getState().update({ activeScreenId: home ? 'home' : 'identity', editingTopicId: undefined, manifestPhase: undefined })
      }
    }}>
      <header className="fm-header">
        <a className="fm-logo" href="#top" aria-label="SANYO dau trang">
          <img src="/sanyo-logo.png" alt="SANYO" />
        </a>
        <div className="fm-hero-badges" aria-label="2027 MANIFEST VISION BOARD 2027">
          <span className="fm-pill">2027 MANIFEST VISION BOARD</span>
          <span className="fm-year-digits" aria-hidden="true">
            {[2, 0, 2, 7].map((digit, digitIndex) => (
              <span className="fm-year-digit" key={`${digit}-${digitIndex}`}>
                {digit}
              </span>
            ))}
          </span>
        </div>
        <a className="fm-brand-note" href="#top">
          JAPAN
          <br />
          <b>QUALITY</b>
        </a>
      </header>
      {session && <FullMotionFlow key={session.boardId} session={session} demo={demo} />}
    </main>
  )
}
