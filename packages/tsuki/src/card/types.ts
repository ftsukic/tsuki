import type { ViewProps } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import type { SurfaceProps } from '../surface'
import type { ClassNames } from '../types'

export type CardStyleSlot = 'root' | 'header' | 'body' | 'footer'
export type CardClassNames = ClassNames<CardStyleSlot>
export type CardStyles = Partial<Record<CardStyleSlot, StyleProp<ViewStyle>>>

export interface CardProps extends SurfaceProps {
  classNames?: CardClassNames
  styles?: CardStyles
}

export interface CardSectionProps extends ViewProps {
  padding?: number
  className?: string
}

export type CardHeaderProps = CardSectionProps
export type CardBodyProps = CardSectionProps
export type CardFooterProps = CardSectionProps
