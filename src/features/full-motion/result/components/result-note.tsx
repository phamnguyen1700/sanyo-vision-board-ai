import { useMemo } from 'react'
import type { VibeCard } from '../../types'
import { getRandomResultQuote } from '../data/quotes'

type ResultNoteProps = {
  vibe: VibeCard
}

export function ResultNote({ vibe }: ResultNoteProps) {
  const quote = useMemo(() => getRandomResultQuote(vibe), [vibe])

  return (
    <div className="fm-result-quote" data-result-quote="true">
      {quote.text}
    </div>
  )
}
