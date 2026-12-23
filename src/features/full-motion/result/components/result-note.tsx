import { useMemo } from 'react'
import type { VibeCard } from '@/types/full-motion.types'

type ResultNoteProps = {
  vibe: VibeCard
  seed: string
}

const quoteAssets = {
  creative: [
    '/result/Tự do sáng tạo/2027,  Nghĩ gì làm nấy  Vô cùng mát tay,  bùng nổ ý tưởng hay!_.png',
    '/result/Tự do sáng tạo/2027,  Sáng tạo hết sảy Nghĩ khác làm hay, mãi cool mãi đỉnh!_.png',
    '/result/Tự do sáng tạo/2027, Chất chơi người dơi  Cool không cần đợi, tới luôn bạn ơi!.png',
  ],
  peaceful: [
    '/result/An tĩnh tịnh tâm/2027,  Mát lành thảnh thơi  Không chơi vơi,  chẳng nghĩ ngợi!_.png',
    '/result/An tĩnh tịnh tâm/2027, Mát mẻ khoẻ re Chẳng cần nhà xe, chỉ cần vui vẻ_.png',
    '/result/An tĩnh tịnh tâm/2027, Mãi luôn chân chất Không hề tất bật,  an nhiên chuẩn Nhật.png',
  ],
  outgoing: [
    '/result/Hướng ngoại năng động/2027,  Năng lượng luôn cháy Cực cool cực slay, quẩy khắp đó đây.png',
    '/result/Hướng ngoại năng động/2027,  Vi vu 4 phương Stay cool mọi hướng, rong chơi mọi phường.png',
    '/result/Hướng ngoại năng động/2027, Thêm hội thêm thuyền,  Đồng vibe phải lứa, đúng cool đúng.png',
  ],
} as const

function normalize(value: string) {
  return value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function getQuoteGroup(vibe: VibeCard) {
  const value = normalize(`${vibe.id} ${vibe.note}`)
  if (/(peaceful|an[_ -]?tinh|tinh[_ -]?tam)/.test(value)) return 'peaceful' as const
  if (/(energetic|outgoing|huong[_ -]?ngoai|nang[_ -]?dong)/.test(value)) return 'outgoing' as const
  return 'creative' as const
}

function getStableIndex(seed: string, length: number) {
  let hash = 0
  for (const character of seed) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return hash % length
}

export function ResultNote({ vibe, seed }: ResultNoteProps) {
  const quoteImage = useMemo(() => {
    const group = getQuoteGroup(vibe)
    const assets = quoteAssets[group]
    return assets[getStableIndex(`${seed}:${group}`, assets.length)]
  }, [seed, vibe.id, vibe.note])

  return (
    <div className="fm-result-quote" data-result-quote="true">
      <img src={encodeURI(quoteImage)} alt="" aria-hidden="true" />
    </div>
  )
}
