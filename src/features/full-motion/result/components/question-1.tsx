import type { VibeCard } from '@/types/full-motion.types'

const vibeStickers: Record<string, string> = {
  creative: '/result/1/VISION_BOARD_Template_SangTao.png',
  peaceful: '/result/1/VISION_BOARD_Template_AnTinh.png',
  outgoing: '/result/1/VISION_BOARD_Template_HuongNgoai.png',
}

export function FullMotionResultQuestion1({ item }: { item: VibeCard }) {
  const sticker = vibeStickers[item.id] ?? vibeStickers.creative

  return (
    <div className="fm-result-slot fm-result-slot--q1" aria-label={`Sticker vibe ${item.note}`}>
      <img className="fm-result-q1-sticker" src={sticker} alt={item.note} />
    </div>
  )
}
