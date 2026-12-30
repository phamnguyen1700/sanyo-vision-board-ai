import { useRef } from 'react'
import { useFinalizePlayerManifest, useGenerateCustomPlayerImage, usePlayerImageQueue, usePlayerResult, useUpsertPlayerAnswer } from '@/hooks/player'
import { buildManifestRequest } from '@/lib/manifest-request'
import { fullMotionScenes } from '@/lib/full-motion-flow'
import { useFullMotionStore } from '@/stores/full-motion.store'
import type { Question } from '@/types/question.types'
import type { Session } from '@/lib/vision-session'

const scenes = fullMotionScenes.filter(scene => scene.topicId)

export function useManifest(session: Session, ordered: Question[]) {
  const update = useFullMotionStore(s => s.update)
  const finalize = useFinalizePlayerManifest()
  const syncCustomAnswer = useGenerateCustomPlayerImage()
  const syncAnswer = useUpsertPlayerAnswer()
  const restored = usePlayerResult(session.playerId)
  const queue = usePlayerImageQueue(session.playerId)
  const player = restored.data
  const lock = useRef(false)

  async function manifest() {
    if (lock.current || player?.status === 'completed' || ordered.length < 5) return

    // Move to Result immediately. The manifest request can take several
    // seconds while answers are synchronized and images are queued. Keeping
    // manifestPhase unset during that work makes getResumeScreen() resolve
    // back to Review, which is especially visible on mobile behind the
    // loading overlay.
    update({ activeScreenId: 'result', manifestPhase: 'result' })

    if (session.playerId) {
      lock.current = true
      try {
        const request = buildManifestRequest(session, scenes, ordered)
        // Re-sync every answer before finalizing. This also repairs a draft
        // that lost an answer when the user returned to edit another topic.
        for (const answer of request.answers) {
          if (answer.customText) {
            await syncCustomAnswer.mutateAsync({
              playerId: session.playerId,
              questionCode: answer.questionCode,
              customText: answer.customText,
            })
            continue
          }
          await syncAnswer.mutateAsync({
            playerId: session.playerId,
            questionCode: answer.questionCode,
            values: answer.values,
            customText: answer.customText,
          })
        }
        await finalize.mutateAsync({
          playerId: session.playerId,
          answers: request.answers,
        })
      } catch {
        void restored.refetch()
        update({ activeScreenId: 'result' })
      } finally {
        lock.current = false
      }
      return
    }
    // A real session must always have created its player at Start. Never use
    // the one-shot manifest endpoint here because it creates a second player
    // and can replace the canonical id after a slow draft request.
    update({ activeScreenId: 'review', manifestPhase: undefined })
  }

  const queueByQuestionCode = Object.fromEntries((queue.data ?? []).map(item => [item.questionCode, item]))
  const slots = ordered.slice(0, 5).map((question, i) => {
    const code = question.code
    const image = player?.images.find(item => item.questionCode === code)
    const queueItem = queueByQuestionCode[code]
    const vibe = question.answers.find(a => a.value === session.answers.vibe)?.imageUrl
    const isTerminal = image?.status === 'completed' || image?.status === 'failed'
    const activeQueueItem = isTerminal ? undefined : queueItem
    const status = activeQueueItem?.status ?? image?.status
    return {
      questionCode: code,
      src: image?.imageUrl || (i === 0 ? vibe : undefined),
      loading: i !== 0 && (finalize.isPending || status === 'queued' || status === 'processing'),
      status,
      failed: image?.status === 'failed',
      queuePosition: activeQueueItem?.queuePosition ?? null,
      estimatedWaitSeconds: activeQueueItem?.estimatedWaitSeconds ?? null,
      retry: () => {
        if (session.playerId) void restored.refetch()
      },
    }
  })
  const pending = (
    syncCustomAnswer.isPending ||
    syncAnswer.isPending ||
    finalize.isPending
  )
  const failed = (
    (session.manifestPhase === 'result' && player?.status === 'draft' && !pending) ||
    syncCustomAnswer.isError ||
    syncAnswer.isError ||
    finalize.isError ||
    restored.isError ||
    Boolean(player?.images.some(image => image.status === 'failed'))
  )
  return {
    playerId: session.playerId,
    visionBoard: player?.visionBoard ?? null,
    restoring: restored.isLoading,
    manifest,
    slots,
    completed: player?.status === 'completed',
    pending,
    failed,
    // A failed Manifest must retry synchronization and finalization, not only
    // refetch the same incomplete player response.
    retry: () => player?.status === 'completed' ? restored.refetch() : manifest(),
  }
}
