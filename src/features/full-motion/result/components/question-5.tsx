import { ResultImage, type ImageSlot } from './result-image'
export function FullMotionResultQuestion5({ slot }: { slot: ImageSlot }) {
  return (
    <div className="fm-result-slot fm-result-slot--q5" aria-label="Nền kết quả câu 5">
      <div className="fm-result-photo fm-result-photo--q5">
        <ResultImage slot={slot} />
      </div>
    </div>
  )
}
