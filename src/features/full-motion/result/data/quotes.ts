import type { VibeCard } from '@/types/full-motion.types'

export type ResultQuote = {
  text: string
  group: 'creative' | 'peaceful' | 'outgoing'
}

const quotesByGroup: Record<ResultQuote['group'], string[]> = {
  creative: [
    '2027, nghĩ gì làm nấy\nvô cùng mát tay, bùng nổ ý tưởng hay!',
    '2027, chất chơi người dơi\ncool không cần đợi, tới luôn bạn ơi!',
    '2027, sáng tạo hết sảy\nnghĩ khác làm hay, mãi cool mãi đỉnh!',
  ],
  peaceful: [
    '2027, mát lành thảnh thơi,\nkhông chơi vơi, chẳng nghĩ ngợi!',
    '2027, mát mẻ khoẻ re,\nchẳng cần nhà xe, chỉ cần vui vẻ',
    '2027, mãi luôn chân chất,\nkhông hề tất bật, an nhiên chuẩn Nhật!',
  ],
  outgoing: [
    '2027, vi vu 4 phương,\nStay cool mọi hướng, rong chơi mọi phường',
    '2027, năng lượng luôn cháy\ncực cool cực slay, quẩy khắp đó đây!',
    '2027, thêm hội thêm thuyền,\nđồng vibe phải lứa, đúng cool đúng chất!',
  ],
}

function normalize(value: string) {
  return value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function getGroup(vibe: VibeCard) {
  const value = normalize(`${vibe.id} ${vibe.note}`)
  if (/(creative|tu[_ -]?do|sang[_ -]?tao)/.test(value)) return 'creative' as const
  if (/(peaceful|an[_ -]?tinh|tinh[_ -]?tam)/.test(value)) return 'peaceful' as const
  if (/(energetic|outgoing|huong[_ -]?ngoai|nang[_ -]?dong)/.test(value)) return 'outgoing' as const
  return 'creative' as const
}

export function getRandomResultQuote(vibe: VibeCard): ResultQuote {
  const group = getGroup(vibe)
  const quotes = quotesByGroup[group]
  return { group, text: quotes[Math.floor(Math.random() * quotes.length)] }
}
