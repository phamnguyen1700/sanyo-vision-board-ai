import { ResultImage, type ImageSlot } from './result-image'
export function FullMotionResultQuestion2({ slot }: { slot: ImageSlot }) {
  return (
    <div className="fm-result-slot fm-result-slot--q2" aria-label="Nền kết quả câu 2">
      <div className="fm-result-photo fm-result-photo--q2">
        <ResultImage slot={slot} />
      </div>
    </div>
  )
}
