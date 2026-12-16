import { createContext, useContext } from 'react'
import type { GridDirection } from './types'

export interface GridContextValue {
  bordered: boolean
  center: boolean
  columnNum: number
  gutter: number
  square: boolean
  direction: GridDirection
}

export const defaultGridContext: GridContextValue = {
  bordered: true,
  center: true,
  columnNum: 4,
  gutter: 0,
  square: false,
  direction: 'vertical',
}

export const GridContext = createContext<GridContextValue>(defaultGridContext)

export function useGridContext() {
  return useContext(GridContext)
}
