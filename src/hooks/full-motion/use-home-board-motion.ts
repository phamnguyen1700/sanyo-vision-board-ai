import { useEffect, useRef, useState } from 'react'

export type HomeBoardMotionPhase = 'hidden' | 'entering' | 'idle'

// The last cluster starts at 760ms and the entry animation lasts 1150ms.
// Keep the idle phase after every cluster has fully settled so ambient motion
// never overlaps and restarts the entry animation.
const ENTRANCE_DURATION = 2000

export function useHomeBoardMotion(active: boolean): HomeBoardMotionPhase {
  const wasActive = useRef(active)
  const [phase, setPhase] = useState<HomeBoardMotionPhase>(
    active ? 'entering' : 'hidden',
  )

  useEffect(() => {
    if (!active) {
      wasActive.current = false
      setPhase('hidden')
      return
    }

    if (!wasActive.current) setPhase('entering')
    wasActive.current = true

    const timer = window.setTimeout(() => setPhase('idle'), ENTRANCE_DURATION)
    return () => window.clearTimeout(timer)
  }, [active])

  return phase
}
