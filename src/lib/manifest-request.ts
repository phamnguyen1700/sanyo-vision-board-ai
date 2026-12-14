import type { Session } from './vision-session'
import type { JourneyScene, TopicId } from './journey-flow'
import type { JourneyQuestion } from '@/types/journey-question.types'
import type { PlayerManifestRequest } from '@/types/player.types'

export function buildManifestRequest(
  session: Session,
  topicScenes: readonly JourneyScene[],
  orderedQuestions: readonly JourneyQuestion[],
): PlayerManifestRequest {
  const questionCodeByTopic = Object.fromEntries(
    topicScenes.map((scene, index) => [scene.topicId, orderedQuestions[index]?.code]),
  ) as Partial<Record<TopicId, string | undefined>>
  const answers: PlayerManifestRequest['answers'] = topicScenes.map((scene) => {
    const answer = session.answers[scene.topicId!]
    const questionCode = questionCodeByTopic[scene.topicId!]
    const question = orderedQuestions.find((item) => item.code === questionCode)
    const values = typeof answer === 'string'
      ? (answer ? [answer] : [])
      : Array.isArray(answer)
        ? answer
        : [answer?.destination].filter((value): value is string => Boolean(value))
    const matchedAnswers = values.map((value) => question?.answers.find(
      (candidate) => candidate.value === value || candidate.content === value,
    ))
    const customText = values.find((_, index) => !matchedAnswers[index])
    const mappedValues = values.map((value, index) => matchedAnswers[index]?.value ?? value)
    return questionCode ? {
      questionCode,
      values: mappedValues,
      ...(customText ? { customText } : {}),
    } : null
  }).filter((item): item is NonNullable<typeof item> => item !== null)

  return {
    name: session.identity.name,
    gender: session.identity.gender,
    phone: session.identity.phone,
    marketingConsent: session.identity.marketingConsent,
    dataUsageConsent: session.identity.dataUsageConsent,
    answers,
  }
}
