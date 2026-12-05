import { createContext } from 'react'
import type { CardClassNames, CardStyles } from './types'

export const CardStyleContext = createContext<{
  classNames?: CardClassNames
  styles?: CardStyles
}>({})
