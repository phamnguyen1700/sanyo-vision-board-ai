import { create } from 'zustand'
import { createEmptySession, readSession, saveSession, type Session } from '@/lib/vision-session'

const empty = () => createEmptySession({
  name: '', gender: '', phone: '',
  privacyConsent: false, dataUsageConsent: false, marketingConsent: false,
})

type State = {
  session: Session | null
  hydrated: boolean
  restore: () => void
  update: (patch: Partial<Session>) => void
  reset: () => void
}

export const useFullMotionStore = create<State>((set, get) => ({
  session: null,
  hydrated: false,
  restore() {
    try {
      set({
        session: readSession() ?? empty(),
        hydrated: true,
      })
    } catch (error) {
      console.error('Unable to restore local Vision Board session', error)
      set({ session: empty(), hydrated: true })
    }
  },
  update(patch) {
    const { session } = get()
    if (!session) return
    const next = { ...session, ...patch }
    saveSession(next)
    set({ session: next })
  },
  reset() {
    const session = empty()
    saveSession(session)
    set({ session })
  },
}))
