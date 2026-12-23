import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CommonButton } from '@/components/common/button';
import { FullMotionQ1Text } from './components/full-motion-q1-text';
import { FullMotionQ1VibeSelector } from './components/full-motion-q1-vibe-selector';

import type { VibeCard } from '@/types/full-motion.types'

type Props = {
  active?: boolean
  vibes: VibeCard[]
  onNext: () => void
  editing: boolean
  vibe: string;
  onVibe: (value: string) => void;
};



export function FullMotionQ1({ active = false, vibe, onVibe, vibes, onNext, editing }: Props) {
  const wasActive = useRef(active)
  const [entryPhase, setEntryPhase] = useState<'hidden' | 'entering' | 'idle'>(
    active ? 'entering' : 'hidden',
  )

  useEffect(() => {
    if (!active) {
      wasActive.current = false
      setEntryPhase('hidden')
      return
    }

    if (!wasActive.current) setEntryPhase('entering')
    wasActive.current = true

    const timer = window.setTimeout(() => setEntryPhase('idle'), 1750)
    return () => window.clearTimeout(timer)
  }, [active])

  return (
    <section className={`fm-q1-section fm-q1-section--${entryPhase}`}>
      <FullMotionQ1Text />
      <FullMotionQ1VibeSelector vibes={vibes} vibe={vibe} onVibe={onVibe} />
      <div className="fm-q1-actions">
        <CommonButton onClick={onNext} disabled={!vibe} variant="primary" icon={<ArrowRight size={16} />}>{editing ? 'Lưu và xem lại' : 'Bật mí tiếp'}</CommonButton>
      </div>
    </section>
  );
}

