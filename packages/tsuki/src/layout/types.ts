import type { ReactNode } from 'react'
import type { FlexStyle, StyleProp, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type RowSlot = 'root'
export type RowClassNames = ClassNames<RowSlot>

export interface RowStyles {
  root?: StyleProp<ViewStyle>
}

export interface RowProps extends Omit<ViewProps, 'style' | 'className'> {
  children?: ReactNode
  /** Single value applies horizontal spacing; tuple is `[horizontal, vertical]`. */
  gutter?: number | [number, number]
  wrap?: boolean
  justify?: FlexStyle['justifyContent']
  align?: FlexStyle['alignItems']
  className?: string
  classNames?: RowClassNames
  style?: StyleProp<ViewStyle>
  styles?: RowStyles
}

export type ColSlot = 'root' | 'content'
export type ColClassNames = ClassNames<ColSlot>

export interface ColStyles {
  root?: StyleProp<ViewStyle>
  content?: StyleProp<ViewStyle>
}

export interface ColProps extends Omit<ViewProps, 'style' | 'className'> {
  children?: ReactNode
  /** Number of 24-column grid spans in 0..24. `0` renders nothing; omitted stretches evenly. */
  span?: number
  /** Number of 24-column grid offsets in 0..24. */
  offset?: number
  className?: string
  classNames?: ColClassNames
  style?: StyleProp<ViewStyle>
  styles?: ColStyles
}
