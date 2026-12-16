import type { ReactNode } from 'react'
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type CalendarMode = 'month' | 'week'
export type CalendarWeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type CalendarSemanticSlot =
  | 'root'
  | 'header'
  | 'heading'
  | 'navigation'
  | 'navigationButton'
  | 'weekdayHeader'
  | 'weekday'
  | 'grid'
  | 'week'
  | 'day'
  | 'dayLabel'
  | 'selectedDay'
  | 'selectedDayLabel'
  | 'todayDay'
  | 'todayDayLabel'
  | 'outsideDayLabel'
  | 'disabledDayLabel'
  | 'dayExtra'
  | 'mark'
  | 'handle'
  | 'handleBar'

export type CalendarClassNames = ClassNames<CalendarSemanticSlot>

export interface CalendarMark {
  color?: string
  label?: string
  content?: ReactNode
}

export interface CalendarStyles {
  root?: StyleProp<ViewStyle>
  header?: StyleProp<ViewStyle>
  heading?: StyleProp<TextStyle>
  navigation?: StyleProp<ViewStyle>
  navigationButton?: StyleProp<ViewStyle>
  weekdayHeader?: StyleProp<ViewStyle>
  weekday?: StyleProp<TextStyle>
  grid?: StyleProp<ViewStyle>
  week?: StyleProp<ViewStyle>
  day?: StyleProp<ViewStyle>
  dayLabel?: StyleProp<TextStyle>
  selectedDay?: StyleProp<ViewStyle>
  selectedDayLabel?: StyleProp<TextStyle>
  todayDay?: StyleProp<ViewStyle>
  todayDayLabel?: StyleProp<TextStyle>
  outsideDayLabel?: StyleProp<TextStyle>
  disabledDayLabel?: StyleProp<TextStyle>
  dayExtra?: StyleProp<ViewStyle>
  mark?: StyleProp<ViewStyle>
  handle?: StyleProp<ViewStyle>
  handleBar?: StyleProp<ViewStyle>
}

export interface CalendarProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  mode?: CalendarMode
  defaultMode?: CalendarMode
  onModeChange?: (mode: CalendarMode) => void
  collapsible?: boolean
  value?: Date
  defaultValue?: Date
  currentDate?: Date
  defaultCurrentDate?: Date
  weekStartsOn?: CalendarWeekStart
  weekdayLabels?: readonly string[]
  markedDates?: Readonly<Record<string, readonly CalendarMark[]>>
  renderDayExtra?: (date: Date) => ReactNode
  disabledDate?: (date: Date) => boolean
  onChange?: (date: Date) => void
  onCurrentDateChange?: (date: Date) => void
  className?: string
  classNames?: CalendarClassNames
  style?: StyleProp<ViewStyle>
  styles?: CalendarStyles
}
