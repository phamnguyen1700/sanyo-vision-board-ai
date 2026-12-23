export type MotionAnswer = {
  id: string
  label: string
  detail: string
  emoji: string
}

export type MotionQuestion = {
  id: string
  number: string
  title: string
  subtitle: string
  answers: MotionAnswer[]
}

export type VibeCard = {
  id: string
  note: string
  image: string
  color: string
  pin: string
  tape: string
}
