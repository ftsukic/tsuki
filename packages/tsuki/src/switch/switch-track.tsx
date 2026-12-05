import { createElement, useCallback, useState } from 'react'
import type { LayoutChangeEvent, ViewProps } from 'react-native'
import { StyleSheet, View } from 'react-native'
import type { ColorValue } from 'react-native'
import {
  createAnimatedComponent,
  interpolateColor,
  useAnimatedStyle,
} from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'
import { Loading } from '../loading'
import { semanticClassName } from '../style/semantic'
import { useTsukiTheme } from '../theme/theme'
import type { SwitchGeometry } from './geometry'
import type { SwitchClassNames, SwitchStyles } from './types'

const AnimatedView = createAnimatedComponent(View)

export interface SwitchTrackProps {
  active: boolean
  activeColor: ColorValue
  inactiveColor: ColorValue
  classNames?: SwitchClassNames
  geometry: SwitchGeometry
  loading: boolean
  progress: SharedValue<number>
  styles?: SwitchStyles
  thumbColor: ColorValue
  testID?: string
}

function hasBackgroundClass(value: string | undefined): boolean {
  return /(?:^|\s)bg(?:-|\s|$)/.test(value ?? '')
}

export function SwitchTrack({
  active,
  activeColor,
  inactiveColor,
  classNames,
  geometry,
  loading,
  progress,
  styles,
  thumbColor,
  testID,
}: SwitchTrackProps) {
  const theme = useTsukiTheme()
  const [layout, setLayout] = useState({ width: 0, height: 0 })
  const trackClassName = semanticClassName(
    classNames,
    'track',
    'relative justify-center overflow-hidden',
  )
  const thumbClassName = semanticClassName(classNames, 'thumb', 'items-center justify-center')
  const loadingClassName = semanticClassName(classNames, 'loading')
  const trackStyle = StyleSheet.flatten(styles?.track)
  const thumbStyle = StyleSheet.flatten(styles?.thumb)
  const customBackground =
    trackStyle?.backgroundColor != null || hasBackgroundClass(classNames?.track)
  const canInterpolate =
    !customBackground && typeof activeColor === 'string' && typeof inactiveColor === 'string'
  const measuredHeight = layout.height || geometry.height
  const measuredWidth = layout.width || geometry.width
  const thumbInset = Math.max(
    0,
    (geometry.thumbInset * measuredHeight) / Math.max(1, geometry.height),
  )
  const thumbSize = Math.max(0, measuredHeight - thumbInset * 2)
  const travelDistance = Math.max(0, measuredWidth - thumbSize - thumbInset * 2)

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setLayout((current) =>
      current.width === width && current.height === height ? current : { width, height },
    )
  }, [])
  const trackAnimatedStyle = useAnimatedStyle(() => {
    'worklet'

    return canInterpolate
      ? {
          backgroundColor: interpolateColor(
            progress.get(),
            [0, 1],
            [inactiveColor as string, activeColor as string],
          ),
        }
      : {}
  }, [activeColor, canInterpolate, inactiveColor])
  const thumbAnimatedStyle = useAnimatedStyle(() => {
    'worklet'

    return thumbStyle?.transform == null
      ? { transform: [{ translateX: progress.get() * travelDistance }] }
      : {}
  }, [thumbStyle?.transform, travelDistance])
  const resolvedTrackStyle = [
    {
      width: geometry.width,
      height: geometry.height,
      borderRadius: geometry.borderRadius,
    },
    customBackground
      ? undefined
      : { backgroundColor: canInterpolate ? undefined : active ? activeColor : inactiveColor },
    styles?.track,
    trackAnimatedStyle,
  ]

  return createElement(
    AnimatedView,
    {
      className: trackClassName,
      onLayout,
      testID: testID ? `${testID}-track` : undefined,
      style: resolvedTrackStyle,
      accessible: false,
    } as ViewProps & { className?: string },
    createElement(
      AnimatedView,
      {
        className: thumbClassName,
        testID: testID ? `${testID}-thumb` : undefined,
        style: [
          {
            position: 'absolute',
            top: thumbInset,
            left: thumbInset,
            width: thumbSize,
            height: thumbSize,
            borderRadius: thumbSize / 2,
            backgroundColor: thumbColor,
          },
          styles?.thumb,
          thumbAnimatedStyle,
        ],
        accessible: false,
      } as ViewProps & { className?: string },
      loading
        ? createElement(Loading, {
            accessible: false,
            importantForAccessibility: 'no-hide-descendants',
            size: Math.max(10, Math.round(thumbSize * 0.6)),
            color: theme.semantic.colorPrimaryForeground,
            className: loadingClassName,
            style: styles?.loading,
          })
        : null,
    ),
  )
}
