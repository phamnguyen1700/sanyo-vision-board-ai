import type { VibeCard } from '../../types'

export function FullMotionReviewQuestion1({ item }: { item?: VibeCard }) {
  if (!item) return null

  return (
    <div className="fm-review-q1">
      <div className="fm-q1-vibe-grid">
        <div className="fm-q1-vibe-group" role="group" aria-label="Vibe đã chọn">
          <div className="fm-vibes">
            <div className={`fm-vibe fm-vibe--${item.color} is-selected`}>
              <img className="fm-vibe-pin" src={`/q1/pin-${item.pin}.png`} alt="" aria-hidden="true" />
              <div className="fm-vibe-image-wrap">
                <img className="fm-vibe-image" src={item.image} alt="" aria-hidden="true" />
                <span className="fm-vibe-note">
                  <img className="fm-vibe-tape" src={`/q1/tape-${item.tape}.png`} alt="" aria-hidden="true" />
                  <small>{item.note}</small>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <img className="fm-review-q1-wind" src="/home/assets/gio.png" alt="" aria-hidden="true" />
    </div>
  )
}
