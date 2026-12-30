import type { VibeCard } from '@/types/full-motion.types'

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
                  <small>
                    <svg className="fm-vibe-note-art" viewBox="0 0 300 50" role="img" aria-label={item.note}>
                      <text
                        x="150"
                        y="33"
                        textAnchor="middle"
                        fill="#df2450"
                        stroke="#fff"
                        strokeWidth="10"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        paintOrder="stroke fill"
                        fontFamily="1FTV VIP DK Cool Crayon, cursive"
                        fontSize="29"
                        fontWeight="700"
                      >
                        {item.note}
                      </text>
                    </svg>
                  </small>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <img className="fm-review-q1-wind fm-review-ambient-tilt" src="/home/assets/gio.png" alt="" aria-hidden="true" />
    </div>
  )
}
