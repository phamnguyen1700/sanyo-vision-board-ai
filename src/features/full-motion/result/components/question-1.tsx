import { ResultImage, type ImageSlot } from './result-image'
import type { VibeCard } from '../../types'

export function FullMotionResultQuestion1({ item, slot, answer }: { item: VibeCard; slot: ImageSlot; answer: string }) {
  return (
    <div className="fm-result-slot fm-result-slot--q1">
      <img className="fm-result-q1-paper" src="/result/1/giay-vo-trang-doc.png" alt="" aria-hidden="true" />
      <div className={`fm-result-q1-vibe fm-vibe fm-vibe--${item.color} is-selected`}>
        <div className="fm-vibe-image-wrap">
          <ResultImage slot={slot} className="fm-vibe-image" />
        </div>
        <img className="fm-vibe-pin" src={`/q1/pin-${item.pin}.png`} alt="" aria-hidden="true" />
      </div>
      <div className="fm-result-answer-banner">{answer}</div>
      <img className="fm-result-q1-cup" src="/result/1/cup.png" alt="" aria-hidden="true" />
    </div>
  )
}
