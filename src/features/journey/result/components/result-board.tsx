'use client'

import { ArrowDownToLine, ArrowLeft, Copy, RotateCcw, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { playerService } from '@/services/journey'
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
  vibeImageUrl?: string | null
  imageSlotsVisible: boolean
}

function formatWait(seconds: number) {
  if (seconds >= 3600) return `${Math.ceil(seconds / 3600)} giờ`
  if (seconds >= 60) return `${Math.ceil(seconds / 60)} phút`
  return `${seconds} giây`
}

export function ResultBoard({ session, results, onReplay, onBackToReview, player, imageStatusByQuestionCode, vibeImageUrl, imageSlotsVisible }: ResultBoardProps) {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [secondsPassed, setSecondsPassed] = useState(0)
  const queue = useQuery({
    queryKey: ['player-image-queue', player?.id],
    queryFn: ({ signal }) => playerService.getImageQueue(player!.id, signal),
    enabled: Boolean(player?.id),
    refetchInterval: (query) => query.state.data?.some((image) => image.status === 'queued' || image.status === 'processing') ? 15000 : false,
  })
  useEffect(() => {
    setSecondsPassed(0)
  }, [player?.id])
  useEffect(() => {
    const timer = window.setInterval(() => setSecondsPassed((value) => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const waiting = queue.data?.filter((image) => image.status === 'queued' || image.status === 'processing') ?? []
  const longestWait = Math.max(0, ...waiting.map((image) => image.estimatedWaitSeconds ?? 0))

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
            vibeImageUrl={vibeImageUrl}
            imageSlotsVisible={imageSlotsVisible}
            demoGender={player ? null : demoGender}
            queueByQuestionCode={Object.fromEntries(
              (queue.data ?? []).map((image) => [image.questionCode, {
                queuePosition: image.queuePosition,
                estimatedWaitSeconds: image.estimatedWaitSeconds,
              }]),
            )}
            queueSecondsPassed={secondsPassed}
          />
        </TiltCard>
      </figure>
      {false && waiting.length > 0 && (
        <p className="vision-result__queue" role="status">
          Đang chuẩn bị {waiting.length} ảnh · Vị trí chờ ước tính: {Math.max(...waiting.map((image) => image.queuePosition ?? 1))}
          {' · '}{longestWait > secondsPassed
            ? `Còn khoảng ${formatWait(longestWait - secondsPassed)} (ước tính).`
            : 'Đang cập nhật thời gian chờ...'}
        </p>
      )}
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
