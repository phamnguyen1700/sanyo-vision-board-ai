import { useRef, useState } from 'react'
import { useFinalizePlayerManifest, useManifestPlayer, usePlayerImageQueue, usePlayerResult, useUpsertPlayerAnswer } from '@/hooks/player'
import { buildManifestRequest } from '@/lib/manifest-request'
import { fullMotionScenes } from '@/lib/full-motion-flow'
import { useFullMotionStore } from '@/stores/full-motion.store'
import type { Question } from '@/types/question.types'
import type { PlayerResponse } from '@/types/player.types'
import type { Session } from '@/lib/vision-session'
import { env } from '@/config/env.config'
import { getDemoImage } from '@/features/full-motion/demo-data'

const scenes = fullMotionScenes.filter(scene => scene.topicId)

export function useManifest(session: Session, ordered: Question[], demo: boolean) {
  const update = useFullMotionStore(s => s.update)
  const submit = useManifestPlayer()
  const finalize = useFinalizePlayerManifest()
  const syncAnswer = useUpsertPlayerAnswer()
  const [created, setCreated] = useState<PlayerResponse>()
  const preview = demo || env.disableManifestApi
  const restored = usePlayerResult(!preview ? session.playerId : undefined)
  const queue = usePlayerImageQueue(!preview ? session.playerId : undefined)
  const player = created?.id === session.playerId && restored.data?.status !== 'completed'
    ? created
    : restored.data ?? (created?.id === session.playerId ? created : undefined)
  const lock = useRef(false)

  async function manifest() {
    if (lock.current) return
    if (env.disableManifestApi) {
      update({ activeScreenId: 'result', manifestPhase: 'result' })
      return
    }

    // Move to Result immediately. The manifest request can take several
    // seconds while answers are synchronized and images are queued. Keeping
    // manifestPhase unset during that work makes getResumeScreen() resolve
    // back to Review, which is especially visible on mobile behind the
    // loading overlay.
    update({ activeScreenId: 'result', manifestPhase: 'result' })

    if (session.playerId || demo) {
      if (session.playerId && !demo) {
        lock.current = true
        try {
          const request = buildManifestRequest(session, scenes, ordered)
          // Re-sync every answer before finalizing. This also repairs a draft
          // that lost an answer when the user returned to edit another topic.
          for (const answer of request.answers) {
            await syncAnswer.mutateAsync({
              playerId: session.playerId,
              questionCode: answer.questionCode,
              values: answer.values,
              customText: answer.customText,
            })
          }
          const finalized = await finalize.mutateAsync({
            playerId: session.playerId,
            answers: request.answers,
          })
          setCreated(finalized)
          void restored.refetch()
        } catch {
          update({ activeScreenId: 'result' })
        } finally {
          lock.current = false
        }
      } else {
        update({ activeScreenId: 'result', manifestPhase: 'result' })
      }
      return
    }
    lock.current = true
    try {
      const result = await submit.mutateAsync(buildManifestRequest(session, scenes, ordered))
      setCreated(result)
      update({ playerId: result.id, activeScreenId: 'result', manifestPhase: 'result' })
    } catch {
      // The mutation error is rendered on the result screen.
    } finally {
      lock.current = false
    }
  }

  const slots = ordered.slice(0, 5).map((question, i) => {
    const code = question.code
    const image = player?.images.find(item => item.questionCode === code)
    const queueItem = queue.data?.find(item => item.questionCode === code)
    const vibe = question.answers.find(a => a.value === session.answers.vibe)?.imageUrl
    const imagePending = image?.status === 'queued' || image?.status === 'processing' ||
      queueItem?.status === 'queued' || queueItem?.status === 'processing'
    const isPending = !preview && (submit.isPending || finalize.isPending ||
      (i !== 0 && imagePending))
    return {
      questionCode: code,
      src: preview
        ? i === 0
          ? question.answers.find(answer => answer.value === session.answers.vibe)?.imageUrl || vibe
          : getDemoImage(session.identity.gender, i)
        : image?.imageUrl || (i === 0 ? vibe : undefined),
      loading: i !== 0 && isPending,
      // The queue endpoint is the freshest source while an image is active.
      status: queueItem?.status ?? image?.status,
      failed: image?.status === 'failed',
      queuePosition: queueItem?.queuePosition ?? null,
      estimatedWaitSeconds: queueItem?.estimatedWaitSeconds ?? null,
      retry: () => {
        if (session.playerId) void restored.refetch()
      },
    }
  })
  const queueByQuestionCode = Object.fromEntries((queue.data ?? []).map(item => [item.questionCode, item]))
  const pending = !env.disableManifestApi && (submit.isPending || syncAnswer.isPending || finalize.isPending)
  const failed = !env.disableManifestApi && (
    submit.isError ||
    syncAnswer.isError ||
    finalize.isError ||
    restored.isError ||
    Boolean(player?.images.some(image => image.status === 'failed'))
  )
  return {
    playerId: session.playerId,
    visionBoard: player?.visionBoard ?? null,
    manifest,
    slots,
    queueByQuestionCode,
    pending,
    failed,
    // A failed Manifest must retry synchronization and finalization, not only
    // refetch the same incomplete player response.
    retry: () => failed ? manifest() : session.playerId ? restored.refetch() : manifest(),
  }
}
