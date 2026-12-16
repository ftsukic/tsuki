import { createElement, forwardRef, useLayoutEffect, useRef } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { View } from 'react-native'
import type { StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { useMotionValue } from '../motion/useMotionValue'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { ProgressCircle } from './progress-circle'
import { getProgressStatusColor, PROGRESS_CLASS_NAMES } from './style'
import type {
  ProgressProps,
  ProgressStrokeLinecap,
  ProgressThemeTokens,
  ProgressType,
} from './types'

function normalizePercentage(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, value))
}

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

function resolveTokenStrokeWidth(
  tokens: ProgressThemeTokens,
  type: ProgressType,
  fallback?: number,
): number {
  return type === 'circle'
    ? positiveOr(fallback, positiveOr(tokens.circleStrokeWidth, 6))
    : positiveOr(fallback, positiveOr(tokens.height, 6))
}

export const Progress = forwardRef<ComponentRef<typeof View>, ProgressProps>(function Progress(
  {
    percentage = 0,
    type = 'line',
    status = 'normal',
    color,
    trackColor,
    strokeWidth,
    strokeLinecap = 'round',
    size,
    showPivot = true,
    pivotText,
    pivotColor,
    className,
    classNames,
    style,
    styles,
    accessible = true,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.Progress
  const normalizedPercentage = normalizePercentage(percentage)
  const resolvedSize = positiveOr(size, positiveOr(tokens.circleSize, 88))
  const resolvedStrokeWidth = resolveTokenStrokeWidth(tokens, type, strokeWidth)
  const resolvedPivotFontSize = positiveOr(tokens.pivotFontSize, 11)
  const resolvedPivotLineHeight = positiveOr(tokens.pivotLineHeight, 16)
  const animationDuration = nonNegativeOr(tokens.animationDuration, 240)
  const statusColor = getProgressStatusColor(theme, status)
  const resolvedColor = color ?? statusColor
  const resolvedTrackColor = trackColor ?? theme.semantic.colorFillStrong
  const resolvedPivotColor = pivotColor ?? resolvedColor
  const { value: animatedPercentage, animateTo: animatePercentage } =
    useMotionValue(normalizedPercentage)
  const previousPercentage = useRef(normalizedPercentage)

  useLayoutEffect(() => {
    if (previousPercentage.current === normalizedPercentage) return
    previousPercentage.current = normalizedPercentage
    animatePercentage(normalizedPercentage, { duration: animationDuration })
  }, [animationDuration, animatePercentage, normalizedPercentage])

  const lineTrackAnimatedStyle = useAnimatedStyle(() => ({
    width: `${animatedPercentage.value}%`,
  }))
  const isCircle = type === 'circle'
  const lineRadius = strokeLinecap === 'round' ? resolvedStrokeWidth / 2 : 0
  const rootClassName = semanticClassName(
    classNames,
    'root',
    isCircle ? PROGRESS_CLASS_NAMES.rootCircle : PROGRESS_CLASS_NAMES.root,
    className,
  )
  const rootBaseStyle: StyleProp<ViewStyle> = isCircle
    ? {
        width: resolvedSize,
        height: resolvedSize,
        alignItems: 'center',
        justifyContent: 'center',
      }
    : { width: '100%' }
  const pivotStyle: StyleProp<TextStyle> = [
    {
      color: resolvedPivotColor,
      fontFamily: theme.typography.fontFamily,
      fontSize: resolvedPivotFontSize,
      lineHeight: resolvedPivotLineHeight,
      textAlign: 'center',
    },
    styles?.pivotText,
  ]
  const renderPivot = () =>
    renderTextContent(pivotText ?? `${Math.round(normalizedPercentage)}%`, {
      accessible: false,
      className: semanticClassName(classNames, 'pivotText', PROGRESS_CLASS_NAMES.pivotText),
      style: pivotStyle,
    })

  const content = isCircle
    ? [
        createElement(
          View,
          {
            key: 'circle',
            accessible: false,
            className: semanticClassName(classNames, 'circle', PROGRESS_CLASS_NAMES.circle),
            style: [{ width: resolvedSize, height: resolvedSize }, styles?.circle],
          } as ViewProps & { className?: string },
          createElement(ProgressCircle, {
            animatedPercentage,
            percentage: normalizedPercentage,
            size: resolvedSize,
            strokeWidth: resolvedStrokeWidth,
            color: resolvedColor,
            trackColor: resolvedTrackColor,
            strokeLinecap: strokeLinecap as ProgressStrokeLinecap,
          }),
        ),
        showPivot
          ? createElement(
              View,
              {
                key: 'pivot',
                accessible: false,
                pointerEvents: 'none',
                className: semanticClassName(classNames, 'pivot', PROGRESS_CLASS_NAMES.pivotCircle),
                style: [
                  {
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    bottom: 0,
                    left: 0,
                    alignItems: 'center',
                    justifyContent: 'center',
                  },
                  styles?.pivot,
                ],
              } as ViewProps & { className?: string },
              renderPivot(),
            )
          : null,
      ]
    : [
        createElement(
          View,
          {
            key: 'rail',
            accessible: false,
            className: semanticClassName(classNames, 'rail', PROGRESS_CLASS_NAMES.rail),
            style: [
              {
                height: resolvedStrokeWidth,
                backgroundColor: resolvedTrackColor,
                borderRadius: lineRadius,
              },
              styles?.rail,
            ],
          } as ViewProps & { className?: string },
          createElement(Animated.View, {
            key: 'track',
            accessible: false,
            className: semanticClassName(classNames, 'track', PROGRESS_CLASS_NAMES.track),
            style: [
              {
                height: '100%',
                backgroundColor: resolvedColor,
                borderRadius: lineRadius,
              },
              styles?.track,
              lineTrackAnimatedStyle,
            ],
          } as React.ComponentProps<typeof Animated.View> & { className?: string }),
        ),
        showPivot
          ? createElement(
              View,
              {
                key: 'pivot',
                accessible: false,
                pointerEvents: 'none',
                className: semanticClassName(classNames, 'pivot', PROGRESS_CLASS_NAMES.pivot),
                style: styles?.pivot,
              } as ViewProps & { className?: string },
              renderPivot(),
            )
          : null,
      ]

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      accessible,
      accessibilityRole: 'progressbar',
      accessibilityValue: { min: 0, max: 100, now: normalizedPercentage },
      className: rootClassName,
      style: [rootBaseStyle, styles?.root, style],
    } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
    ...content,
  )
})

Progress.displayName = 'Progress'
