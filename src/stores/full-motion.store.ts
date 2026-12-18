import { create } from 'zustand'
import { createEmptySession, readSession, saveSession, type Session } from '@/lib/vision-session'

const demoKey = 'sanyo-full-motion-demo-v2'
const empty = () => createEmptySession({
  name: '', gender: '', phone: '',
  privacyConsent: false, marketingConsent: false, dataUsageConsent: false,
})

type State = {
  session: Session | null
  demo: boolean
  restore: () => void
  update: (patch: Partial<Session>) => void
  reset: () => void
}

export const useFullMotionStore = create<State>((set, get) => ({
  session: empty(),
  demo: false,
  restore() {
    // Use the complete API-backed flow so every question and answer is rendered.
    const demo = false
    try {
      set({ demo, session: readSession(demo ? demoKey : undefined) ?? empty() })
    } catch (error) {
      console.error('Unable to restore local Vision Board session', error)
      set({ demo, session: empty() })
    }
  },
  update(patch) {
    const { session, demo } = get()
    if (!session) return
    const next = { ...session, ...patch }
    saveSession(next, demo ? demoKey : undefined)
    set({ session: next })
  },
  reset() {
    const session = empty()
    saveSession(session, get().demo ? demoKey : undefined)
    set({ session })
  },
}))
