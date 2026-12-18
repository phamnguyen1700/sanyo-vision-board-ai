import { ResultImage, type ImageSlot } from './result-image'
export function FullMotionResultQuestion3({ slot }: { slot: ImageSlot }) {
  return (
    <div className="fm-result-slot fm-result-slot--q3" aria-label="Nền kết quả câu 3">
      <div className="fm-result-photo fm-result-photo--q3">
        <ResultImage slot={slot} />
      </div>
    </div>
  )
}
