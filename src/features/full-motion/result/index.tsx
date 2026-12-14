import { useRef, useState } from 'react'
import { ArrowLeft, Download, Share2, Copy, RotateCcw } from 'lucide-react'
import { CommonButton } from '@/components/common/button'
import type { VibeCard } from '../types'
import type { useManifest } from '../hooks/use-manifest'
import { exportBoard } from './export-board'
import { FullMotionResultQuestion1 } from './components/question-1'
import { FullMotionResultQuestion2 } from './components/question-2'
import { FullMotionResultQuestion3 } from './components/question-3'
import { FullMotionResultQuestion4 } from './components/question-4'
import { FullMotionResultQuestion5 } from './components/question-5'

type Props = {
  vibe: VibeCard
  result: ReturnType<typeof useManifest>
  answers: string[]
  onBack: () => void
  onReplay: () => void
}

export function FullMotionResult({ vibe, result, answers, onBack, onReplay }: Props) {
  const board = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const { slots, pending, failed } = result

  async function act(action: 'download' | 'copy' | 'share') {
    if (!board.current || saving) return
    setSaving(true)
    setMessage('')
    try {
      const url = location.origin + location.pathname + location.search
      if (action === 'copy' || (action === 'share' && !navigator.share)) {
        await navigator.clipboard.writeText(url)
        setMessage('Đã sao chép liên kết chương trình.')
        return
      }
      const file = await exportBoard(board.current)
      if (action === 'share') {
        const files = [file]
        await navigator.share({ title: 'SANYO Vision Board 2027',
          ...(navigator.canShare?.({ files }) ? { files } : { url }) })
      } else {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(file)
        link.download = file.name
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      setMessage(error instanceof Error && error.message === 'pending'
        ? 'Hãy đợi tải đủ 5 ảnh hoặc thử lại ở khung ảnh bị lỗi.'
        : 'Chưa thể thực hiện thao tác này. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="fm-result" aria-label="Vision Board 2027">
      <div className="fm-result-board" ref={board}>
        <img className="fm-result-board-image" src="/result/corkboard.png" alt="" />
        <FullMotionResultQuestion1 item={vibe} slot={slots[0]} answer={answers[0]} />
        <FullMotionResultQuestion2 slot={slots[1]} answer={answers[1]} />
        <FullMotionResultQuestion3 slot={slots[2]} answer={answers[2]} />
        <FullMotionResultQuestion4 slot={slots[3]} answer={answers[3]} />
        <FullMotionResultQuestion5 slot={slots[4]} answer={answers[4]} />
        <img className="fm-result-vision-board-sticker" src="/result/vision-board-27-collage.png" alt="" />
      </div>
      <div className="fm-result-actions">
        <CommonButton variant="outline" disabled={pending} onClick={onBack} icon={<ArrowLeft />} iconPosition="start">Xem lại</CommonButton>
        {failed ? <CommonButton onClick={() => void result.retry()}>Thử lại</CommonButton> : <>
          <CommonButton disabled={saving || pending} onClick={() => act('download')} icon={<Download />}>Tải về máy</CommonButton>
          <CommonButton disabled={saving || pending} onClick={() => act('share')} icon={<Share2 />}>Chia sẻ</CommonButton>
          <CommonButton variant="outline" onClick={() => act('copy')} icon={<Copy />}>Sao chép link</CommonButton>
        </>}
        <CommonButton variant="outline" disabled={pending} onClick={onReplay} icon={<RotateCcw />}>Chơi lại</CommonButton>
      </div>
      <p className="fm-message" role="status">{failed ? 'Chưa thể mở Vision Board. Vui lòng thử lại.' :
        pending ? 'Đang chuẩn bị Vision Board…' : message}</p>
    </section>
  )
}
