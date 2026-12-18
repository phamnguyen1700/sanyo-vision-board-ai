import { useRef, useState } from 'react'
import { useFinalizePlayerManifest, useManifestPlayer, usePlayerImageQueue, usePlayerResult } from '@/hooks/journey'
import { buildManifestRequest } from '@/lib/manifest-request'
import { journeyScenes } from '@/lib/journey-flow'
import { useFullMotionStore } from '@/stores/full-motion.store'
import type { JourneyQuestion } from '@/types/journey-question.types'
import type { PlayerResponse } from '@/types/player.types'
import type { Session } from '@/lib/vision-session'
import { getDemoImage } from '../demo-data'

const scenes = journeyScenes.filter(scene => scene.topicId)

export function useManifest(session: Session, ordered: JourneyQuestion[], demo: boolean) {
  const update = useFullMotionStore(s => s.update)
  const submit = useManifestPlayer()
  const finalize = useFinalizePlayerManifest()
  const [created, setCreated] = useState<PlayerResponse>()
  const restored = usePlayerResult(!demo ? session.playerId : undefined)
  const queue = usePlayerImageQueue(!demo ? session.playerId : undefined)
  const player = created?.id === session.playerId && restored.data?.status !== 'completed'
    ? created
    : restored.data ?? (created?.id === session.playerId ? created : undefined)
  const lock = useRef(false)

  async function manifest() {
    if (lock.current) return
    if (session.playerId || demo) {
      if (session.playerId && !demo) {
        lock.current = true
        try {
          const finalized = await finalize.mutateAsync({
            playerId: session.playerId,
            answers: buildManifestRequest(session, scenes, ordered).answers,
          })
          setCreated(finalized)
          void restored.refetch()
          update({ activeScreenId: 'result', manifestPhase: 'result' })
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
    update({ activeScreenId: 'result' })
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
    const isPending = !demo && (submit.isPending || finalize.isPending || restored.isFetching ||
      image?.status === 'queued' || image?.status === 'processing' ||
      queueItem?.status === 'queued' || queueItem?.status === 'processing')
    return {
      questionCode: code,
      src: demo
        ? i === 0
          ? question.answers.find(answer => answer.value === session.answers.vibe)?.imageUrl || vibe
          : getDemoImage(session.identity.gender, i)
        : image?.imageUrl || (i === 0 ? vibe : undefined),
      loading: i !== 0 && isPending,
      failed: image?.status === 'failed',
      queuePosition: queueItem?.queuePosition ?? null,
      estimatedWaitSeconds: queueItem?.estimatedWaitSeconds ?? null,
      retry: () => {
        if (session.playerId) void restored.refetch()
      },
    }
  })
  const queueByQuestionCode = Object.fromEntries((queue.data ?? []).map(item => [item.questionCode, item]))
  return { playerId: session.playerId, manifest, slots, queueByQuestionCode, pending: submit.isPending || finalize.isPending, failed: submit.isError || finalize.isError || restored.isError || Boolean(player?.images.some(image => image.status === 'failed')),
    retry: () => session.playerId ? restored.refetch() : manifest() }
}
