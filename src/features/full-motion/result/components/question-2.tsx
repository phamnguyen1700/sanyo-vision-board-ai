import { ResultImage, type ImageSlot } from './result-image'
export function FullMotionResultQuestion2({ slot, answer }: { slot: ImageSlot; answer: string }) {
  return (
    <div className="fm-result-slot fm-result-slot--q2" aria-label="Nền kết quả câu 2">
      <img className="fm-result-q2-paper" src="/result/2/so-luu-niem-gingham-do-trang.png" alt="" aria-hidden="true" />
      <div className="fm-result-photo fm-result-photo--q2">
        <ResultImage slot={slot} />
      </div>
      <div className="fm-result-answer-banner">{answer}</div>
    </div>
  )
}
