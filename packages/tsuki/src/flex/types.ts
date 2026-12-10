import type { FlexStyle, ViewProps } from 'react-native'

/**
 * @deprecated Use `View` with `flexDirection`/`gap` styles instead. This
 * compatibility component only exists for the beta.1 consumer surface.
 */
export interface FlexProps extends ViewProps {
  className?: string
  /** @deprecated Use `flexDirection` instead. */
  direction?: 'row' | 'column'
  flexDirection?: FlexStyle['flexDirection']
  wrap?: boolean
  gap?: number
  align?: FlexStyle['alignItems']
  justify?: FlexStyle['justifyContent']
}
