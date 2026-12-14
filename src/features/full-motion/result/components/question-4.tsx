import { ResultImage, type ImageSlot } from './result-image'
export function FullMotionResultQuestion4({ slot, answer }: { slot: ImageSlot; answer: string }) {
  return (
    <div className="fm-result-slot fm-result-slot--q4" aria-label="Nền kết quả câu 4">
      <img className="fm-result-q4-paper" src="/result/4/giay-do-hoa-tiet.png" alt="" aria-hidden="true" />
      <div className="fm-result-photo fm-result-photo--q4">
        <ResultImage slot={slot} />
      </div>
      <div className="fm-result-answer-banner">{answer}</div>
    </div>
  )
}
