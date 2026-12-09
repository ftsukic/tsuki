import { createContext } from 'react'

interface SwipeCellGroupContextValue {
  register: (id: string, close: () => void) => () => void
  requestOpen: (id: string) => void
}

export const SwipeCellGroupContext = createContext<SwipeCellGroupContextValue | null>(null)
