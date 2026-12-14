import { ResultImage, type ImageSlot } from './result-image'
export function FullMotionResultQuestion5({ slot, answer }: { slot: ImageSlot; answer: string }) {
  return (
    <div className="fm-result-slot fm-result-slot--q5" aria-label="Nền kết quả câu 5">
      <img className="fm-result-q5-paper" src="/result/5/so-tay-sticker.png" alt="" aria-hidden="true" />
      <div className="fm-result-photo fm-result-photo--q5">
        <ResultImage slot={slot} />
      </div>
      <div className="fm-result-answer-banner">{answer}</div>
    </div>
  )
}
