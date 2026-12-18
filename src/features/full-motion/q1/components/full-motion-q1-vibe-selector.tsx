import { useEffect, useRef } from 'react'
import type { VibeCard } from '../../types'

type Props = {
  vibes: VibeCard[]
  vibe: string
  onVibe: (value: string) => void
}

export function FullMotionQ1VibeSelector({ vibes, vibe, onVibe }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const selected = useRef(vibe)
  const select = useRef(onVibe)
  selected.current = vibe
  select.current = onVibe

  useEffect(() => {
    const element = track.current
    if (!element) return
    const media = window.matchMedia('(max-width: 720px)')
    let timer: ReturnType<typeof setTimeout> | undefined
    function align() {
      if (!media.matches || !element) return
      const index = Math.max(0, vibes.findIndex(item => item.id === selected.current))
      const card = element.children[index] as HTMLElement | undefined
      if (!card) return
      element.scrollLeft = card.offsetLeft - element.offsetLeft - (element.clientWidth - card.offsetWidth) / 2
      if (!selected.current && vibes[index]) select.current(vibes[index].id)
    }
    function chooseCentered() {
      if (!media.matches || !element) return
      const center = element.scrollLeft + element.clientWidth / 2
      const cards = Array.from(element.children) as HTMLElement[]
      const closest = cards.reduce((best, card) => {
        const distance = (item: HTMLElement) => Math.abs(item.offsetLeft - element.offsetLeft + item.offsetWidth / 2 - center)
        return distance(card) < distance(best) ? card : best
      }, cards[0])
      const item = vibes[cards.indexOf(closest)]
      if (item && item.id !== selected.current) select.current(item.id)
    }
    function onScroll() {
      clearTimeout(timer)
      timer = setTimeout(chooseCentered, 120)
    }
    align()
    element.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', align)
    return () => {
      clearTimeout(timer)
      element.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', align)
    }
  }, [vibes])

  const slotAssets = [
    { pin: 'do', tape: 'soc-xanh' },
    { pin: 'vang', tape: 'ke-vang' },
    { pin: 'xanh', tape: 'cham-tim' },
  ]

  return (
    <div className="fm-q1-vibe-grid">
      <div className="fm-q1-vibe-group" role="group" aria-label="Chọn vibe cho năm 2027">
        <div className="fm-vibes" ref={track} onTouchStart={event => event.stopPropagation()} onTouchMove={event => event.stopPropagation()} onTouchEnd={event => event.stopPropagation()}>
          {vibes.map((item, index) => {
            const slot = index === 0 ? 'left' : index === 1 ? 'center' : 'right'
            const assets = slotAssets[index] ?? item
            return (
            <button
              key={item.id}
              type="button"
              className={`fm-vibe fm-vibe--${item.color} fm-vibe-slot-${slot} ${vibe === item.id ? 'is-selected' : ''}`}
              onClick={event => {
                onVibe(item.id)
                if (window.matchMedia('(max-width: 720px)').matches) {
                  const card = event.currentTarget
                  const element = track.current
                  if (element) element.scrollTo({ left: card.offsetLeft - element.offsetLeft - (element.clientWidth - card.offsetWidth) / 2, behavior: 'smooth' })
                }
              }}
              aria-pressed={vibe === item.id}
            >
              <img className="fm-vibe-pin" src={`/q1/pin-${assets.pin}.png`} alt="" aria-hidden="true" />
              <div className="fm-vibe-image-wrap">
                <img className="fm-vibe-image" src={item.image} alt="" />
                <span className="fm-vibe-note">
                  <img className="fm-vibe-tape" src={`/q1/tape-${assets.tape}.png`} alt="" aria-hidden="true" />
                  <small>
                    <svg className="fm-vibe-note-art" viewBox="0 0 400 60" role="img" aria-label={item.note}>
                      <text
                        x="200"
                        y="39"
                        textAnchor="middle"
                        fill="#df2450"
                        stroke="#fff"
                        strokeWidth="16"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        paintOrder="stroke fill"
                        fontFamily="1FTV VIP DK Cool Crayon, cursive"
                        fontSize="32"
                        fontWeight="700"
                      >
                        {item.note}
                      </text>
                    </svg>
                  </small>
                </span>
              </div>
              <span className="fm-vibe-check" aria-hidden="true">✓</span>
            </button>
            )
          })}
        </div>
      </div>
    </div>
  );
}

