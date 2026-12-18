'use client'

import { useEffect, useRef, type RefObject } from 'react'

type GestureOptions = {
  root: RefObject<HTMLElement | null>
  fixedViewport?: boolean
  enabled: boolean
  blocked: boolean
  onNext: () => void
  onPrevious: () => void
}

// Native scrolling inside a screen takes priority. A fresh gesture at its edge can navigate.
export function useJourneyGestures({ root, fixedViewport = false, enabled, blocked, onNext, onPrevious }: GestureOptions) {
  const latest = useRef({ blocked, onNext, onPrevious })
  useEffect(() => { latest.current = { blocked, onNext, onPrevious } }, [blocked, onNext, onPrevious])

  useEffect(() => {
    const element = root.current
    if (!element || !enabled) return
    let accumulated = 0
    let lastWheel = 0
    let lastNavigation = 0
    let gesture: 'idle' | 'scrolling' | 'navigated' = 'idle'
    let pointer: { x: number; y: number; start: EventTarget | null; top: boolean; bottom: boolean } | null = null

    const ignore = (target: EventTarget | null) => target instanceof Element &&
      Boolean(target.closest(fixedViewport ? 'input, textarea, select, [contenteditable=true]' : 'input, textarea, select, button, a, [contenteditable="true"], [data-no-journey-gesture]'))
    const scrollArea = () => fixedViewport ? element : element.querySelector<HTMLElement>('.journey-screen:not([aria-hidden="true"]) .journey-screen__scroll')
    const atEdge = (area: HTMLElement, forward: boolean) => fixedViewport || (forward
      ? area.scrollHeight - area.clientHeight - area.scrollTop <= 2
      : area.scrollTop <= 2)
    const navigate = (forward: boolean) => {
      if (latest.current.blocked) return
      const now = performance.now()
      if (now - lastNavigation < 500) return
      lastNavigation = now
      if (forward) latest.current.onNext()
      else latest.current.onPrevious()
    }

    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || ignore(event.target)) return
      const now = performance.now()
      if (now - lastWheel > 220) { accumulated = 0; gesture = 'idle' }
      lastWheel = now
      if (latest.current.blocked || gesture === 'navigated') { event.preventDefault(); gesture = 'navigated'; return }
      if (gesture === 'scrolling') return
      const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1)
      if (!delta) return
      const area = scrollArea()
      if (area && !atEdge(area, delta > 0)) { gesture = 'scrolling'; return }
      event.preventDefault()
      if (Math.sign(accumulated) !== Math.sign(delta)) accumulated = 0
      accumulated += delta
      if (Math.abs(accumulated) >= 65) { gesture = 'navigated'; navigate(delta > 0) }
    }
    const pointerStart = (event: PointerEvent) => {
      if ((event.pointerType && event.pointerType !== 'touch') || event.isPrimary === false) return
      const area = scrollArea()
      if (!area || ignore(event.target)) { pointer = null; return }
      element.setPointerCapture?.(event.pointerId)
      pointer = { x: event.clientX, y: event.clientY, start: event.target, top: atEdge(area, false), bottom: atEdge(area, true) }
    }
    const pointerEnd = (event: PointerEvent) => {
      if ((event.pointerType && event.pointerType !== 'touch') || !pointer) return
      const dx = pointer.x - event.clientX
      const dy = pointer.y - event.clientY
      const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy
      if (Math.abs(delta) >= 45 && (delta > 0 ? pointer.bottom : pointer.top)) navigate(delta > 0)
      element.releasePointerCapture?.(event.pointerId)
      pointer = null
    }
    const pointerMove = (event: PointerEvent) => {
      if (pointer && event.cancelable) event.preventDefault()
    }
    const cancelPointer = () => { pointer = null }
    const touchStart = (event: TouchEvent) => {
      const touch = event.changedTouches[0]
      const area = scrollArea()
      if (!touch || !area || !element.contains(event.target as Node) || ignore(event.target)) {
        pointer = null
        return
      }
      pointer = {
        x: touch.clientX,
        y: touch.clientY,
        start: event.target,
        top: atEdge(area, false),
        bottom: atEdge(area, true),
      }
    }
    const touchMove = (event: TouchEvent) => {
      if (pointer && event.cancelable) event.preventDefault()
    }
    const touchEnd = (event: TouchEvent) => {
      const touch = event.changedTouches[0]
      if (!touch || !pointer) return
      const dx = pointer.x - touch.clientX
      const dy = pointer.y - touch.clientY
      const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy
      if (Math.abs(delta) >= 45 && (delta > 0 ? pointer.bottom : pointer.top)) navigate(delta > 0)
      pointer = null
    }
    element.addEventListener('wheel', wheel, { passive: false })
    element.addEventListener('pointerdown', pointerStart, { passive: true })
    element.addEventListener('pointermove', pointerMove, { passive: false })
    element.addEventListener('pointerup', pointerEnd, { passive: true })
    element.addEventListener('pointercancel', cancelPointer)
    window.addEventListener('touchstart', touchStart, { capture: true, passive: true })
    window.addEventListener('touchmove', touchMove, { capture: true, passive: false })
    window.addEventListener('touchend', touchEnd, { capture: true, passive: true })
    window.addEventListener('touchcancel', cancelPointer, { capture: true })
    return () => {
      element.removeEventListener('wheel', wheel)
      element.removeEventListener('pointerdown', pointerStart)
      element.removeEventListener('pointermove', pointerMove)
      element.removeEventListener('pointerup', pointerEnd)
      element.removeEventListener('pointercancel', cancelPointer)
      window.removeEventListener('touchstart', touchStart, true)
      window.removeEventListener('touchmove', touchMove, true)
      window.removeEventListener('touchend', touchEnd, true)
      window.removeEventListener('touchcancel', cancelPointer, true)
    }
  }, [root, enabled, fixedViewport])
}
