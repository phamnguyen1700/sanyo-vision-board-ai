'use client'

import { ArrowDownToLine, ArrowLeft, Copy, RotateCcw, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Session } from '@/lib/vision-session'
import { TiltCard } from '@/components/motion/tilt-card'
import type { JourneyResult } from '../../hooks/use-journey-results'
import type { PlayerImageGenerationStatus, PlayerResponse } from '@/types/player.types'
import { downloadVisionBoard, VisionBoardCanvas } from './vision-board-canvas'

type ResultBoardProps = {
  session: Session
  results: readonly JourneyResult[]
  onReplay?: () => void
  onBackToReview?: () => void
  player: PlayerResponse | null
  imageStatusByQuestionCode: Readonly<Record<string, PlayerImageGenerationStatus>>
  imageSlotsVisible: boolean
}

export function ResultBoard({ session, results, onReplay, onBackToReview, player, imageStatusByQuestionCode, imageSlotsVisible }: ResultBoardProps) {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (copiedTimer.current) clearTimeout(copiedTimer.current)
  }, [])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      setError('')
      setCopied(true)
      if (copiedTimer.current) clearTimeout(copiedTimer.current)
      copiedTimer.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Chưa thể sao chép liên kết. Bạn thử lại nhé.')
    }
  }

  const share = async () => {
    if (!navigator.share) {
      await copyLink()
      return
    }
    try {
      await navigator.share({
        title: 'SANYO Vision Board 2027',
        text: `Vision Board 2027 của ${session.identity.name}`,
        url: location.href,
      })
      setError('')
    } catch (reason) {
      if (reason instanceof Error && reason.name === 'AbortError') return
      setError('Chưa thể chia sẻ. Bạn thử lại nhé.')
    }
  }

  const normalizedGender = session.identity.gender.trim().toLocaleLowerCase()
  const demoGender = normalizedGender === 'nữ' || normalizedGender === 'nu' || normalizedGender === 'female'
    ? 'female'
    : 'male'

  return (
      <section className="vision-result" aria-label={`Vision Board 2027 của ${session.identity.name}`}>
      <figure className="vision-result__design">
        <TiltCard className="vision-result__tilt">
          <VisionBoardCanvas
            results={results}
            images={player?.images ?? []}
            imageStatusByQuestionCode={imageStatusByQuestionCode}
            imageSlotsVisible={imageSlotsVisible}
            demoGender={demoGender}
          />
        </TiltCard>
      </figure>
      <div className="vision-result__actions">
        <button type="button" className="button button--primary" onClick={() => void share()}>
          <Share2 size={17} aria-hidden="true" /> Chia sẻ vision board
        </button>
        <button type="button" className="button button--ghost" onClick={() => downloadVisionBoard(document.querySelector<HTMLCanvasElement>('.vision-result__canvas'))}>
          <ArrowDownToLine size={17} aria-hidden="true" /> Tải xuống
        </button>
        <button type="button" className="button button--ghost" onClick={() => void copyLink()}>
          <Copy size={17} aria-hidden="true" /> {copied ? 'Đã sao chép!' : 'Sao chép liên kết'}
        </button>
        {onReplay && <button type="button" className="button button--ghost" onClick={onReplay}>
          <RotateCcw size={16} aria-hidden="true" /> Chơi lại
        </button>}
        {onBackToReview && <button type="button" className="button button--ghost" onClick={onBackToReview}>
          <ArrowLeft size={16} aria-hidden="true" /> Xem lại câu trả lời
        </button>}
      </div>
      {error && <p className="vision-result__error" role="alert">{error}</p>}
      </section>
  )
}
