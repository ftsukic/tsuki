import { createContext, useContext } from 'react'

export type RowGutterContext = readonly [number, number]

export const RowContext = createContext<RowGutterContext>([0, 0])

export function useRowGutter(): RowGutterContext {
  return useContext(RowContext)
}
