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
      const headerHeight = Math.min(90, Math.max(56, width / 16))
      page.style.setProperty('--fm-header-height', `${headerHeight}px`)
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
        <a className="fm-brand-note" href="#top">
          <img src="/JAPAN%20QUALITY%20for%20Sanyo.png" alt="JAPAN QUALITY" />
        </a>
      </header>
      {session && <FullMotionFlow key={session.boardId} session={session} demo={demo} />}
    </main>
  )
}
