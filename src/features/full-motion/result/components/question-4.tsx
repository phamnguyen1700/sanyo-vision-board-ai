import { ResultImage, type ImageSlot } from './result-image'
export function FullMotionResultQuestion4({ slot }: { slot: ImageSlot }) {
  return (
    <div className="fm-result-slot fm-result-slot--q4" aria-label="Nền kết quả câu 4">
      <div className="fm-result-photo fm-result-photo--q4">
        <ResultImage slot={slot} />
      </div>
    </div>
  )
}
