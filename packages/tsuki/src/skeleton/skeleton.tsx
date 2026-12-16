import { createElement, forwardRef, useEffect } from 'react'
import type { ComponentRef, ReactNode, RefAttributes } from 'react'
import { View } from 'react-native'
import type { ViewProps, ViewStyle } from 'react-native'
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { useMotionConfig } from '../motion/useMotionConfig'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { normalizeSkeletonRowCount, resolveSkeletonRowWidth, SKELETON_CLASS_NAMES } from './style'
import type { SkeletonProps } from './types'

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

export const Skeleton = forwardRef<ComponentRef<typeof View>, SkeletonProps>(function Skeleton(
  {
    loading = true,
    avatar = false,
    avatarSize,
    avatarShape = 'round',
    title = false,
    titleWidth = '40%',
    row = 3,
    rowWidth,
    round = false,
    animate = true,
    children,
    className,
    classNames,
    style,
    styles,
    accessibilityRole,
    accessibilityState,
    accessible,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.Skeleton
  const { shouldAnimate, durationScale } = useMotionConfig()
  const opacity = useSharedValue(1)
  const resolvedAvatarSize = positiveOr(avatarSize, positiveOr(tokens.avatarSize, 40))
  const rowHeight = positiveOr(tokens.rowHeight, 16)
  const rowGap = nonNegativeOr(tokens.rowGap, 12)
  const titleHeight = positiveOr(tokens.titleHeight, 18)
  const borderRadius = nonNegativeOr(tokens.borderRadius, 4)
  const animationDuration = nonNegativeOr(tokens.animationDuration, 1200)
  const rowCount = normalizeSkeletonRowCount(row)
  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }))
  const fillColor = theme.semantic.colorFill
  const capsuleRadius = round ? 9999 : borderRadius

  useEffect(() => {
    cancelAnimation(opacity)
    opacity.set(1)
    if (!loading || !animate || !shouldAnimate) {
      return () => cancelAnimation(opacity)
    }

    const phaseDuration = Math.max(1, (animationDuration / 2) * durationScale)
    opacity.set(
      withRepeat(
        withSequence(
          withTiming(0.45, {
            duration: phaseDuration,
            easing: Easing.linear,
          }),
          withTiming(1, {
            duration: phaseDuration,
            easing: Easing.linear,
          }),
        ),
        -1,
        false,
      ),
    )

    return () => cancelAnimation(opacity)
  }, [animate, animationDuration, durationScale, loading, opacity, shouldAnimate])

  const rootClassName = semanticClassName(classNames, 'root', SKELETON_CLASS_NAMES.root, className)
  const avatarClassName = semanticClassName(classNames, 'avatar', SKELETON_CLASS_NAMES.avatar)
  const contentClassName = semanticClassName(classNames, 'content', SKELETON_CLASS_NAMES.content)
  const titleClassName = semanticClassName(classNames, 'title', SKELETON_CLASS_NAMES.title)
  const paragraphClassName = semanticClassName(
    classNames,
    'paragraph',
    SKELETON_CLASS_NAMES.paragraph,
  )
  const rowClassName = semanticClassName(classNames, 'row', SKELETON_CLASS_NAMES.row)

  const avatarDefaultStyle: ViewStyle = {
    width: resolvedAvatarSize,
    height: resolvedAvatarSize,
    marginRight: rowGap,
    flexShrink: 0,
    backgroundColor: fillColor,
    borderRadius: avatarShape === 'square' ? borderRadius : resolvedAvatarSize / 2,
  }
  const titleDefaultStyle: ViewStyle = {
    height: titleHeight,
    width: titleWidth,
    backgroundColor: fillColor,
    borderRadius: capsuleRadius,
  }
  const paragraphDefaultStyle: ViewStyle = {
    width: '100%',
  }
  const rowDefaultStyle: ViewStyle = {
    height: rowHeight,
    backgroundColor: fillColor,
    borderRadius: capsuleRadius,
  }

  const placeholderItems: ReactNode[] = []
  if (title) {
    placeholderItems.push(
      createElement(View, {
        key: 'title',
        accessible: false,
        pointerEvents: 'none',
        className: titleClassName,
        style: [titleDefaultStyle, styles?.title],
      } as ViewProps & { className?: string }),
    )
  }
  if (rowCount > 0) {
    placeholderItems.push(
      createElement(
        View,
        {
          key: 'paragraph',
          accessible: false,
          pointerEvents: 'none',
          className: paragraphClassName,
          style: [
            paragraphDefaultStyle,
            title ? { marginTop: rowGap } : undefined,
            styles?.paragraph,
          ],
        } as ViewProps & { className?: string },
        ...Array.from({ length: rowCount }, (_, index) =>
          createElement(View, {
            key: index,
            accessible: false,
            pointerEvents: 'none',
            className: rowClassName,
            style: [
              rowDefaultStyle,
              {
                width: resolveSkeletonRowWidth(rowWidth, index, rowCount),
                marginTop: index > 0 ? rowGap : undefined,
              },
              styles?.row,
            ],
          } as ViewProps & { className?: string }),
        ),
      ),
    )
  }

  const contentNode = createElement(
    View,
    {
      key: 'content',
      accessible: false,
      pointerEvents: 'none',
      className: contentClassName,
      style: [{ flex: 1, minWidth: 0 }, styles?.content],
    } as ViewProps & { className?: string },
    ...placeholderItems,
  )
  const placeholder = createElement(
    Animated.View,
    {
      key: 'placeholder',
      accessible: false,
      pointerEvents: 'none',
      style: animatedStyle,
    },
    avatar
      ? createElement(
          View,
          {
            key: 'row',
            accessible: false,
            pointerEvents: 'none',
            style: { flexDirection: 'row', alignItems: 'flex-start' },
          } as ViewProps,
          createElement(View, {
            key: 'avatar',
            accessible: false,
            pointerEvents: 'none',
            className: avatarClassName,
            style: [avatarDefaultStyle, styles?.avatar],
          } as ViewProps & { className?: string }),
          contentNode,
        )
      : contentNode,
  )

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      accessible: accessible ?? loading,
      accessibilityRole: accessibilityRole ?? (loading ? 'progressbar' : undefined),
      accessibilityState: loading ? { busy: true, ...accessibilityState } : accessibilityState,
      className: rootClassName,
      style: [{ width: '100%' }, styles?.root, style],
    } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
    loading ? placeholder : renderTextContent(children),
  )
})

Skeleton.displayName = 'Skeleton'
