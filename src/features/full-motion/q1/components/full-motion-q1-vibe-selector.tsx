import type { VibeCard } from '../../types'

type Props = {
  vibes: VibeCard[]
  vibe: string
  onVibe: (value: string) => void
}

export function FullMotionQ1VibeSelector({ vibes, vibe, onVibe }: Props) {
  return (
    <div className="fm-q1-vibe-grid">
      <div className="fm-q1-vibe-group" role="group" aria-label="Chọn vibe cho năm 2027">
        <div className="fm-vibes">
          {vibes.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`fm-vibe fm-vibe--${item.color} ${vibe === item.id ? 'is-selected' : ''}`}
              onClick={() => onVibe(item.id)}
              aria-pressed={vibe === item.id}
            >
              <img className="fm-vibe-pin" src={`/q1/pin-${item.pin}.png`} alt="" aria-hidden="true" />
              <div className="fm-vibe-image-wrap">
                <img className="fm-vibe-image" src={item.image} alt="" />
                <span className="fm-vibe-note">
                  <img className="fm-vibe-tape" src={`/q1/tape-${item.tape}.png`} alt="" aria-hidden="true" />
                  <small>{item.note}</small>
                </span>
              </div>
              <span className="fm-vibe-check" aria-hidden="true">✓</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

