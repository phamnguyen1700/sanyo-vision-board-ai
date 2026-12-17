import type { VibeCard } from '../../types'

export function FullMotionReviewQuestion1({ item, slotIndex = 0 }: { item?: VibeCard; slotIndex?: number }) {
  if (!item) return null

  const slotAssets = [
    { pin: 'do', tape: 'soc-xanh' },
    { pin: 'vang', tape: 'ke-vang' },
    { pin: 'xanh', tape: 'cham-tim' },
  ]
  const assets = slotAssets[slotIndex] ?? item
  const slot = slotIndex === 0 ? 'left' : slotIndex === 1 ? 'center' : 'right'

  return (
    <div className="fm-review-q1">
      <div className="fm-q1-vibe-grid">
        <div className="fm-q1-vibe-group" role="group" aria-label="Vibe đã chọn">
          <div className="fm-vibes">
            <div className={`fm-vibe fm-vibe--${item.color} fm-vibe-slot-${slot} is-selected`}>
              <img className="fm-vibe-pin" src={`/q1/pin-${assets.pin}.png`} alt="" aria-hidden="true" />
              <div className="fm-vibe-image-wrap">
                <img className="fm-vibe-image" src={item.image} alt="" aria-hidden="true" />
                <span className="fm-vibe-note">
                  <img className="fm-vibe-tape" src={`/q1/tape-${assets.tape}.png`} alt="" aria-hidden="true" />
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
