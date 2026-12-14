import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CommonButton } from '@/components/common/button';
import { FullMotionQ1Text } from './components/full-motion-q1-text';
import { FullMotionQ1VibeSelector } from './components/full-motion-q1-vibe-selector';

import type { VibeCard } from '../types'

type Props = {
  vibes: VibeCard[]
  onNext: () => void
  onBack: () => void
  editing: boolean
  vibe: string;
  onVibe: (value: string) => void;
};



export function FullMotionQ1({ vibe, onVibe, vibes, onNext, onBack, editing }: Props) {
  return (
    <section className="fm-q1-section">
      <FullMotionQ1Text />
      <FullMotionQ1VibeSelector vibes={vibes} vibe={vibe} onVibe={onVibe} />
      <div className="fm-q1-actions">
        <CommonButton onClick={onBack} variant="outline" icon={<ArrowLeft size={16} />} iconPosition="start">QUAY LẠI</CommonButton>
        <CommonButton onClick={onNext} disabled={!vibe} variant="primary" icon={<ArrowRight size={16} />}>{editing ? 'Lưu và xem lại' : 'Bật mí tiếp'}</CommonButton>
      </div>
    </section>
  );
}

