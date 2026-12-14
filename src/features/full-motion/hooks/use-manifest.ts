import { useRef, useState } from 'react'
import { useGeneratePlayerImage, useManifestPlayer, usePlayerResult } from '@/hooks/journey'
import { buildManifestRequest } from '@/lib/manifest-request'
import { journeyScenes } from '@/lib/journey-flow'
import { useFullMotionStore } from '@/stores/full-motion.store'
import type { JourneyQuestion } from '@/types/journey-question.types'
import type { PlayerResponse, PlayerImageResponse } from '@/types/player.types'
import type { Session } from '@/lib/vision-session'
import { getDemoImage } from '../demo-data'

const scenes = journeyScenes.filter(scene => scene.topicId)

export function useManifest(session: Session, ordered: JourneyQuestion[], demo: boolean) {
  const update = useFullMotionStore(s => s.update)
  const submit = useManifestPlayer()
  const generate = useGeneratePlayerImage()
  const [created, setCreated] = useState<PlayerResponse>()
  const restored = usePlayerResult(!demo && created?.id !== session.playerId ? session.playerId : undefined)
  const player = session.playerId ? (created?.id === session.playerId ? created : restored.data) : undefined
  const lock = useRef(false)
  const pending = useRef(new Set<string>())
  const [images, setImages] = useState<Record<string, PlayerImageResponse>>({})
  const [busy, setBusy] = useState<string[]>([])

  async function generateOne(id: string, code: string) {
    const key = id + ':' + code
    if (pending.current.has(key)) return
    pending.current.add(key)
    setBusy(list => [...list, key])
    try {
      const image = await generate.mutateAsync({ playerId: id, questionCode: code })
      setImages(current => ({ ...current, [key]: image }))
    } catch {
      // Missing images keep their individual retry control.
    } finally {
      pending.current.delete(key)
      setBusy(list => list.filter(item => item !== key))
    }
  }

  async function manifest() {
    if (lock.current) return
    if (session.playerId || demo) {
      update({ activeScreenId: 'result', manifestPhase: 'result' })
      return
    }
    lock.current = true
    update({ activeScreenId: 'result' })
    try {
      const result = await submit.mutateAsync(buildManifestRequest(session, scenes, ordered))
      setCreated(result)
      update({ playerId: result.id, activeScreenId: 'result', manifestPhase: 'result' })
      for (const answer of result.answers) {
        if (answer.customText && !result.images.some(img => img.questionCode === answer.questionCode))
          void generateOne(result.id, answer.questionCode)
      }
    } catch {
      // The mutation error is rendered on the result screen.
    } finally {
      lock.current = false
    }
  }

  const slots = ordered.slice(0, 5).map((question, i) => {
    const code = question.code
    const key = player?.id + ':' + code
    const image = images[key] ?? player?.images.find(item => item.questionCode === code)
    const custom = player?.answers.some(answer => answer.questionCode === code && answer.customText)
    const vibe = question.answers.find(a => a.value === session.answers.vibe)?.imageUrl
    return {
      src: demo
        ? i === 0
          ? question.answers.find(answer => answer.value === session.answers.vibe)?.imageUrl || vibe
          : getDemoImage(session.identity.gender, i)
        : image?.imageUrl || (i === 0 ? vibe : undefined),
      loading: !demo && (submit.isPending || restored.isFetching || busy.includes(key)),
      retry: () => {
        if (custom && player && !image) void generateOne(player.id, code)
        else if (session.playerId) {
          setCreated(undefined)
          if (!created) void restored.refetch()
        }
      },
    }
  })
  return { manifest, slots, pending: submit.isPending, failed: submit.isError || restored.isError,
    retry: () => session.playerId ? restored.refetch() : manifest() }
}
