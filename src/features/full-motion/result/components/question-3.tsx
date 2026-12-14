import { ResultImage, type ImageSlot } from './result-image'
export function FullMotionResultQuestion3({ slot, answer }: { slot: ImageSlot; answer: string }) {
  return (
    <div className="fm-result-slot fm-result-slot--q3" aria-label="Nền kết quả câu 3">
      <img className="fm-result-q3-paper" src="/result/3/nen-kem-tape.png" alt="" aria-hidden="true" />
      <div className="fm-result-photo fm-result-photo--q3">
        <ResultImage slot={slot} />
      </div>
      <div className="fm-result-answer-banner">{answer}</div>
    </div>
  )
}
