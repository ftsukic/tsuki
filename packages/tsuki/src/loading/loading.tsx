import { createElement, forwardRef } from 'react'
import type { ReactNode, RefAttributes } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { Text as TsukiText } from '../text'
import { TextClassContext } from '../text/context'
import { useTsukiTheme } from '../theme/theme'
import { CircularIndicator, SpinnerIndicator } from './loading-indicator'
import type { LoadingProps } from './types'

function isTextContent(children: ReactNode): children is string | number {
  return typeof children === 'string' || typeof children === 'number'
}

export const Loading = forwardRef<View, LoadingProps>(function Loading(
  {
    children,
    type = 'circular',
    size,
    color,
    vertical = false,
    textColor,
    textSize,
    className,
    classNames,
    style,
    styles,
    accessibilityRole,
    accessibilityState,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const resolvedSize = size ?? theme.components.Loading.size
  const resolvedTextSize = textSize ?? theme.components.Loading.textSize
  const resolvedColor = color ?? theme.semantic.colorPrimary
  const rootClassName = semanticClassName(
    classNames,
    'root',
    [vertical ? 'flex-col' : 'flex-row', 'items-center justify-center gap-tsuki-loading-gap'],
    className,
  )
  const indicatorClassName = semanticClassName(
    classNames,
    'indicator',
    'h-tsuki-loading w-tsuki-loading',
  )
  const textClassName = semanticClassName(
    classNames,
    'text',
    'text-tsuki-loading-text text-tsuki-muted',
  )
  const indicatorStyle = [
    size === undefined ? undefined : { width: resolvedSize, height: resolvedSize },
    styles?.indicator,
  ]
  const textStyle = [
    textSize === undefined ? undefined : { fontSize: resolvedTextSize },
    textColor === undefined ? undefined : { color: textColor },
    styles?.text,
  ]
  const content = isTextContent(children) ? (
    <TsukiText style={textStyle}>{children}</TsukiText>
  ) : (
    children
  )
  const indicatorProps = {
    size: resolvedSize,
    color: resolvedColor,
    duration: theme.components.Loading.duration,
    className: indicatorClassName,
    style: indicatorStyle,
  }

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      accessibilityRole: accessibilityRole ?? 'progressbar',
      accessibilityState: { busy: true, ...accessibilityState },
      className: rootClassName,
      style: [styles?.root, style],
    } as ViewProps & RefAttributes<View> & { className: string },
    type === 'spinner'
      ? createElement(SpinnerIndicator, indicatorProps)
      : createElement(CircularIndicator, indicatorProps),
    children == null
      ? null
      : createElement(TextClassContext.Provider, { value: textClassName }, content),
  )
})

Loading.displayName = 'Loading'
