import { useMemo } from 'react'
import type { VibeCard } from '@/types/full-motion.types'

type ResultNoteProps = {
  vibe: VibeCard
  seed: string
  playerName: string
}

const quoteLines = {
  creative: [
    ['NGH\u0128 G\u00CC L\u00C0M N\u1EA4Y', 'V\u00D4 C\u00D9NG M\u00C1T TAY,', 'B\u00D9NG N\u1ED4 \u00DD T\u01AF\u1EDENG HAY!'],
    ['S\u00C1NG T\u1EA0O H\u1EBET S\u1EA2Y', 'NGH\u0128 KH\u00C1C L\u00C0M HAY,', 'M\u00C0 COOL M\u00C3I \u0110\u1EC8NH!'],
    ['CH\u1EA4T CH\u01A0I NG\u01AF\u1EDCI \u0110\u1EDCI', 'COOL KH\u00D4NG C\u1EA6N \u0110\u1EE2I,', 'T\u1EDAI LU\u00D4N B\u1EA0N \u01A0I!'],
  ],
  peaceful: [
    ['M\u00C1T L\u00C0NH TH\u1EA2NH TH\u01A0I', 'KH\u00D4NG CH\u1EDAI V\u1EDAI,', 'CH\u1EB2NG NGHI NG\u1EDC!'],
    ['M\u00C1T M\u1EBA KH\u1ECEE RE', 'CH\u1EB2NG C\u1EA6N NH\u00C0 XE,', 'CH\u1EC8 C\u1EA6N VUI V\u1EBA'],
    ['M\u00C3I LU\u00D4N CH\u00C2N CH\u1EA4T', 'KH\u00D4NG H\u1EC0 T\u1EA4T B\u1EACT,', 'AN NHI\u00CAN CHU\u1EA8N NH\u1EACT!'],
  ],
  outgoing: [
    ['N\u0102NG L\u01AF\u1EE2NG LU\u00D4N CH\u00C1Y', 'C\u1EF0C COOL C\u1EF0C SLAY,', 'QU\u1EA8Y KH\u1EAEP \u0110\u00D3 \u0110\u00C2Y!'],
    ['VI VU 4 PH\u01AF\u01A0NG', 'STAY COOL M\u1ECCI H\u01AF\u1EDANG,', 'RONG CH\u01A0I M\u1ECCI PH\u01AF\u01A0NG'],
    ['TH\u00CAM H\u01A0I TH\u00CAM THUY\u1EC0N,', '\u0110\u00DANG VIBE PH\u1EA2I L\u1EECA,', '\u0110\u00DANG COOL \u0110\u00DANG CH\u1EA4T!'],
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
  for (const character of seed) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  return hash % length
}

export function ResultNote({ vibe, seed, playerName }: ResultNoteProps) {
  const quote = useMemo(() => {
    const group = getQuoteGroup(vibe)
    const quotes = quoteLines[group]
    return quotes[getStableIndex(`${seed}:${group}`, quotes.length)]
  }, [seed, vibe.id, vibe.note])
  const normalizedName = playerName.trim().toUpperCase()

  return (
    <div className="fm-result-quote" data-result-quote="true">
      <svg
        className="fm-result-quote-art"
        viewBox="0 0 900 540"
        overflow="visible"
        role="img"
        aria-label={`2027, ${normalizedName} ${quote.join(' ')}`}
      >
        <text x="20" y="66" fontFamily="SVN Univers, sans-serif" fontSize="72" fontWeight="700">
          <tspan fill="#fff">2027, </tspan>
          <tspan fill="#d7193f" stroke="#fff" strokeWidth="12" strokeLinejoin="round" paintOrder="stroke fill">
            {normalizedName}
          </tspan>
        </text>
        {quote.map((line, index) => (
          <text
            key={line}
            x="20"
            y={155 + index * 100}
            fill="#fff"
            fontFamily="SVN Univers, sans-serif"
            fontSize="72"
            fontWeight="700"
          >
            {line}
          </text>
        ))}
      </svg>
    </div>
  )
}
