import { createContext, useContext, useState, type PropsWithChildren } from 'react'
import { ConfigProvider } from '@ftsukic/tsuki'
import type { MotionConfig } from '@ftsukic/tsuki'

export interface LabMotionPolicy extends Required<MotionConfig> {}

interface InteractionLabContextValue {
  motion: LabMotionPolicy
  setMotion: (motion: LabMotionPolicy) => void
}

const DEFAULT_MOTION: LabMotionPolicy = {
  enabled: true,
  reducedMotion: 'system',
  durationScale: 1,
}

const InteractionLabContext = createContext<InteractionLabContextValue | null>(null)

export function InteractionLabProvider({ children }: PropsWithChildren) {
  const [motion, setMotion] = useState(DEFAULT_MOTION)

  return (
    <InteractionLabContext.Provider value={{ motion, setMotion }}>
      <ConfigProvider theme={{ motion }}>{children}</ConfigProvider>
    </InteractionLabContext.Provider>
  )
}

export function useInteractionLab() {
  const context = useContext(InteractionLabContext)
  if (!context) throw new Error('useInteractionLab must be used inside InteractionLabProvider')
  return context
}
