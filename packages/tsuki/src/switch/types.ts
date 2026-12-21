import type { ColorValue, PressableProps, StyleProp, ViewStyle } from 'react-native'
import type { ClassNames } from '../types'

export type SwitchSize = 'small' | 'medium' | 'large'

export type SwitchClassNames = ClassNames<'root' | 'track' | 'thumb' | 'loading'>

export interface SwitchStyles {
  root?: StyleProp<ViewStyle>
  track?: StyleProp<ViewStyle>
  thumb?: StyleProp<ViewStyle>
  loading?: StyleProp<ViewStyle>
}

export interface SwitchProps<ActiveValueT = boolean, InactiveValueT = boolean> extends Omit<
  PressableProps,
  'children' | 'style' | 'className' | 'disabled' | 'onPress'
> {
  value?: ActiveValueT | InactiveValueT
  defaultValue?: ActiveValueT | InactiveValueT
  activeValue?: ActiveValueT
  inactiveValue?: InactiveValueT
  size?: SwitchSize | number
  disabled?: boolean
  loading?: boolean
  loadingSize?: number
  activeColor?: ColorValue
  inactiveColor?: ColorValue
  thumbColor?: ColorValue
  inactiveThumbColor?: ColorValue
  loadingColor?: ColorValue
  onPress?: PressableProps['onPress']
  onChange?: (value: ActiveValueT | InactiveValueT) => void
  beforeChange?: (value: ActiveValueT | InactiveValueT) => boolean | Promise<boolean>
  className?: string
  classNames?: SwitchClassNames
  style?: StyleProp<ViewStyle>
  styles?: SwitchStyles
}
