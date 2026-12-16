import { createElement, useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ScrollView, View } from 'react-native'
import type { LayoutChangeEvent, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { useMotionConfig } from '../motion/useMotionConfig'
import { renderTextContent } from '../text/render-text'

interface NoticeBarContentProps {
  content?: ReactNode
  contentClassName: string
  contentStyle?: StyleProp<ViewStyle>
  delay: number
  scrollable?: boolean
  speed: number
  testID?: string
  textClassName: string
  textStyle: StyleProp<TextStyle>
  wrapable: boolean
}

function getLayoutWidth(event: LayoutChangeEvent): number | null {
  const width = event.nativeEvent.layout.width
  return typeof width === 'number' && Number.isFinite(width) && width >= 0 ? width : null
}

export function NoticeBarContent({
  content,
  contentClassName,
  contentStyle,
  delay,
  scrollable,
  speed,
  testID,
  textClassName,
  textStyle,
  wrapable,
}: NoticeBarContentProps) {
  const [viewportWidth, setViewportWidth] = useState(0)
  const [contentWidth, setContentWidth] = useState(0)
  const { shouldAnimate, durationScale } = useMotionConfig()
  const translateX = useSharedValue(0)
  const shouldWrap = wrapable && scrollable !== true
  const overflow = viewportWidth > 0 && contentWidth > viewportWidth
  const shouldScroll =
    !shouldWrap &&
    shouldAnimate &&
    contentWidth > 0 &&
    (scrollable === true || (scrollable === undefined && overflow))
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }))

  const handleViewportLayout = useCallback((event: LayoutChangeEvent) => {
    const width = getLayoutWidth(event)
    if (width === null) return
    setViewportWidth((current) => (current === width ? current : width))
  }, [])

  const handleContentLayout = useCallback((event: LayoutChangeEvent) => {
    const width = getLayoutWidth(event)
    if (width === null) return
    setContentWidth((current) => (current === width ? current : width))
  }, [])

  const handleContentSizeChange = useCallback((width: number) => {
    if (typeof width !== 'number' || !Number.isFinite(width) || width < 0) return
    setContentWidth((current) => (current === width ? current : width))
  }, [])

  useEffect(() => {
    cancelAnimation(translateX)
    translateX.set(0)
    if (!shouldScroll) return () => cancelAnimation(translateX)

    const viewport = Math.max(0, viewportWidth)
    const initialDuration = Math.max(1, (contentWidth / speed) * 1000 * durationScale)
    const loopDuration = Math.max(1, ((contentWidth + viewport) / speed) * 1000 * durationScale)
    const delayMs = Math.max(0, delay * durationScale)
    const loop = withRepeat(
      withSequence(
        withTiming(viewport, { duration: 0, easing: Easing.linear }),
        withTiming(-contentWidth, { duration: loopDuration, easing: Easing.linear }),
      ),
      -1,
      false,
    )
    translateX.set(
      withDelay(
        delayMs,
        withSequence(
          withTiming(-contentWidth, { duration: initialDuration, easing: Easing.linear }),
          loop,
        ),
      ),
    )

    return () => cancelAnimation(translateX)
  }, [contentWidth, delay, durationScale, shouldScroll, speed, translateX, viewportWidth])

  const scrollTrackStyle: ViewStyle = {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexShrink: 0,
  }
  const measureScrollStyle: ViewStyle = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
    opacity: 0,
  }
  const scrollContentStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 0,
  }
  const scrollTextProps = {
    numberOfLines: 1,
    className: textClassName,
    style: [textStyle, { flexShrink: 0 }] as StyleProp<TextStyle>,
  }
  const constrainedTextProps = {
    numberOfLines: 1,
    ellipsizeMode: 'tail' as const,
    className: textClassName,
    style: [textStyle, { flexShrink: 1 }] as StyleProp<TextStyle>,
  }

  return createElement(
    View,
    {
      accessible: false,
      className: contentClassName,
      onLayout: handleViewportLayout,
      testID,
      style: [
        {
          position: 'relative',
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
        },
        contentStyle,
      ],
    } as ViewProps & { className?: string },
    shouldWrap
      ? renderTextContent(content, {
          className: textClassName,
          style: [textStyle, { flexShrink: 1 }] as StyleProp<TextStyle>,
        })
      : shouldScroll
        ? createElement(
            ScrollView,
            {
              key: 'scroll',
              accessible: false,
              contentContainerStyle: scrollContentStyle,
              horizontal: true,
              onContentSizeChange: handleContentSizeChange,
              pointerEvents: 'none',
              scrollEnabled: false,
              showsHorizontalScrollIndicator: false,
              style: { flexGrow: 0, width: '100%' },
              testID: testID ? `${testID}-scroll` : undefined,
            },
            <Animated.View
              key="track"
              testID={testID ? `${testID}-track` : undefined}
              onLayout={handleContentLayout}
              style={[scrollTrackStyle, animatedStyle]}
            >
              {renderTextContent(content, scrollTextProps)}
            </Animated.View>,
          )
        : renderTextContent(content, constrainedTextProps),
    !shouldWrap
      ? createElement(
          ScrollView,
          {
            key: 'measure',
            accessible: false,
            accessibilityElementsHidden: true,
            contentContainerStyle: scrollContentStyle,
            horizontal: true,
            importantForAccessibility: 'no-hide-descendants',
            onContentSizeChange: handleContentSizeChange,
            pointerEvents: 'none',
            scrollEnabled: false,
            showsHorizontalScrollIndicator: false,
            style: measureScrollStyle,
            testID: testID ? `${testID}-measure` : undefined,
          },
          <View key="measure-content" onLayout={handleContentLayout} style={scrollTrackStyle}>
            {renderTextContent(content, scrollTextProps)}
          </View>,
        )
      : null,
  )
}

NoticeBarContent.displayName = 'NoticeBar.Content'
