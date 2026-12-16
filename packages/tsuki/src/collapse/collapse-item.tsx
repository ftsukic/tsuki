import {
  Fragment,
  createElement,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import type { ComponentRef, ReactNode, RefAttributes } from 'react'
import { Pressable, View } from 'react-native'
import type {
  LayoutChangeEvent,
  PressableProps,
  TextStyle,
  ViewProps,
  ViewStyle,
} from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { Icon } from '../icon'
import { useMotionValue } from '../motion/useMotionValue'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { CollapseContext } from './context'
import { COLLAPSE_ITEM_CLASS_NAMES } from './style'
import type { CollapseItemProps } from './types'

function easeInOut(value: number) {
  'worklet'
  return value < 0.5 ? 2 * value * value : 1 - (-2 * value + 2) ** 2 / 2
}

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

function isRenderable(value: ReactNode): boolean {
  return value !== undefined && value !== null && value !== false
}

function getPrimitiveText(value: ReactNode): string | undefined {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return String(value)
  }
  if (Array.isArray(value)) {
    const parts = value.map(getPrimitiveText)
    return parts.every((part): part is string => part !== undefined) ? parts.join('') : undefined
  }
  if (isValidElement<{ children?: ReactNode }>(value) && value.type === Fragment) {
    return getPrimitiveText(value.props.children)
  }
  return undefined
}

export const CollapseItem = forwardRef<ComponentRef<typeof View>, CollapseItemProps>(
  function CollapseItem(
    {
      name,
      title,
      value,
      icon,
      disabled = false,
      showArrow = true,
      children,
      className,
      classNames,
      style,
      styles,
      accessibilityRole,
      accessibilityState,
      accessibilityLabel,
      testID,
      ...pressableProps
    },
    ref,
  ) {
    const context = useContext(CollapseContext)
    const theme = useTsukiTheme()
    const tokens = theme.components.Collapse
    const active = context?.isActive(name) ?? false
    const isDisabled = Boolean(disabled)
    const headerMinHeight = positiveOr(tokens.headerMinHeight, 48)
    const paddingHorizontal = nonNegativeOr(tokens.paddingHorizontal, 16)
    const paddingVertical = nonNegativeOr(tokens.paddingVertical, 12)
    const titleFontSize = positiveOr(tokens.titleFontSize, 15)
    const titleLineHeight = positiveOr(tokens.titleLineHeight, 22)
    const contentFontSize = positiveOr(tokens.contentFontSize, 14)
    const contentLineHeight = positiveOr(tokens.contentLineHeight, 20)
    const iconSize = positiveOr(tokens.iconSize, 16)
    const animationDuration = nonNegativeOr(tokens.animationDuration, 220)
    const [contentHeight, setContentHeight] = useState<number | null>(null)
    const [, setAnimationTick] = useState(0)
    const { value: arrowValue, animateTo: animateArrow } = useMotionValue(active ? 180 : 0)
    const { value: heightValue, animateTo: animateHeight } = useMotionValue(0)
    const previousArrowActiveRef = useRef(active)
    const previousHeightActiveRef = useRef(active)
    const previousContentHeightRef = useRef<number | null>(null)
    const initializedHeightRef = useRef(false)

    const animatedArrowStyle = useAnimatedStyle(() => ({
      transform: [{ rotate: `${arrowValue.value}deg` }],
    }))
    const animatedContainerStyle = useAnimatedStyle(() => {
      if (contentHeight === null) {
        return active ? { opacity: 1 } : { height: 0, opacity: 0 }
      }
      return {
        height: heightValue.value,
        opacity: Math.min(1, Math.max(0, arrowValue.value / 180)),
      }
    })

    useLayoutEffect(() => {
      const activeChanged = previousHeightActiveRef.current !== active
      const heightChanged =
        contentHeight !== null && contentHeight !== previousContentHeightRef.current
      previousHeightActiveRef.current = active
      previousContentHeightRef.current = contentHeight
      if (contentHeight === null) return

      if (!initializedHeightRef.current) {
        initializedHeightRef.current = true
        animateHeight(active ? contentHeight : 0, { duration: 0 })
        setAnimationTick((tick) => tick + 1)
        return
      }
      if (activeChanged) {
        animateHeight(active ? contentHeight : 0, {
          duration: animationDuration,
          easing: easeInOut,
        })
        setAnimationTick((tick) => tick + 1)
        return
      }
      if (heightChanged) {
        animateHeight(active ? contentHeight : 0, {
          duration: active ? animationDuration : 0,
          easing: easeInOut,
        })
        setAnimationTick((tick) => tick + 1)
      }
    }, [active, animateHeight, animationDuration, contentHeight])

    useLayoutEffect(() => {
      if (previousArrowActiveRef.current === active) return
      previousArrowActiveRef.current = active
      animateArrow(active ? 180 : 0, { duration: animationDuration, easing: easeInOut })
      setAnimationTick((tick) => tick + 1)
    }, [active, animateArrow, animationDuration])

    const handleContentLayout = useCallback((event: LayoutChangeEvent) => {
      const nextHeight = event.nativeEvent.layout.height
      if (typeof nextHeight !== 'number' || !Number.isFinite(nextHeight) || nextHeight < 0) return
      setContentHeight((current) => (current === nextHeight ? current : nextHeight))
    }, [])

    if (!context) return null

    const handlePress = () => {
      if (isDisabled) return
      context.toggle(name)
    }

    const rootClassName = semanticClassName(
      classNames,
      'root',
      COLLAPSE_ITEM_CLASS_NAMES.root,
      className,
    )
    const headerClassName = semanticClassName(
      classNames,
      'header',
      COLLAPSE_ITEM_CLASS_NAMES.header,
    )
    const leadingClassName = semanticClassName(
      classNames,
      'leading',
      COLLAPSE_ITEM_CLASS_NAMES.leading,
    )
    const titleClassName = semanticClassName(classNames, 'title', COLLAPSE_ITEM_CLASS_NAMES.title)
    const valueClassName = semanticClassName(classNames, 'value', COLLAPSE_ITEM_CLASS_NAMES.value)
    const arrowClassName = semanticClassName(classNames, 'arrow', COLLAPSE_ITEM_CLASS_NAMES.arrow)
    const bodyClassName = semanticClassName(classNames, 'body', COLLAPSE_ITEM_CLASS_NAMES.body)
    const contentClassName = semanticClassName(
      classNames,
      'content',
      COLLAPSE_ITEM_CLASS_NAMES.content,
    )
    const titleDefaultStyle: TextStyle = {
      color: theme.semantic.colorForeground,
      fontFamily: theme.typography.fontFamily,
      fontSize: titleFontSize,
      lineHeight: titleLineHeight,
    }
    const valueDefaultStyle: TextStyle = {
      color: theme.semantic.colorMuted,
      fontFamily: theme.typography.fontFamily,
      fontSize: contentFontSize,
      lineHeight: contentLineHeight,
    }
    const contentDefaultStyle: TextStyle = {
      color: theme.semantic.colorMuted,
      fontFamily: theme.typography.fontFamily,
      fontSize: contentFontSize,
      lineHeight: contentLineHeight,
    }
    const bodyDefaultStyle: ViewStyle = {
      paddingHorizontal,
      paddingVertical,
    }
    const measureStyle: ViewStyle = {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
    }
    const leadingNode = isRenderable(icon)
      ? createElement(
          View,
          {
            accessible: false,
            pointerEvents: 'none',
            className: leadingClassName,
            style: [{ alignItems: 'center', justifyContent: 'center' }, styles?.leading],
          } as ViewProps & { className?: string },
          renderTextContent(icon, {
            style: {
              color: theme.semantic.colorMuted,
              fontFamily: theme.typography.fontFamily,
              fontSize: iconSize,
              lineHeight: iconSize,
            },
          }),
        )
      : null
    const titleNode = createElement(
      View,
      { key: 'title-container', style: { flex: 1, minWidth: 0 } } as ViewProps,
      renderTextContent(title, {
        className: titleClassName,
        style: [titleDefaultStyle, styles?.title],
      }),
    )
    const valueNode = isRenderable(value)
      ? renderTextContent(value, {
          className: valueClassName,
          style: [valueDefaultStyle, styles?.value],
        })
      : null
    const arrowNode = showArrow
      ? createElement(
          View,
          {
            accessible: false,
            pointerEvents: 'none',
            className: arrowClassName,
            style: [{ alignItems: 'center', justifyContent: 'center' }, styles?.arrow],
          } as ViewProps & { className?: string },
          createElement(
            Animated.View,
            {
              pointerEvents: 'none',
              style: animatedArrowStyle,
            },
            createElement(Icon, {
              name: 'DownOutlined',
              size: iconSize,
              color: theme.semantic.colorMuted,
            }),
          ),
        )
      : null
    const headerNode = createElement(
      Pressable,
      {
        ...pressableProps,
        testID,
        accessibilityRole: accessibilityRole ?? 'button',
        accessibilityState: {
          ...accessibilityState,
          expanded: active,
          disabled: isDisabled,
        },
        accessibilityLabel: accessibilityLabel ?? getPrimitiveText(title),
        disabled: isDisabled,
        onPress: handlePress,
        className: headerClassName,
        style: [
          {
            minHeight: headerMinHeight,
            paddingHorizontal,
            flexDirection: 'row',
            alignItems: 'center',
            columnGap: 8,
            backgroundColor: theme.semantic.colorSurfaceElevated,
            overflow: 'hidden',
          },
          styles?.header,
        ],
      } as PressableProps & { className?: string },
      leadingNode,
      titleNode,
      valueNode,
      arrowNode,
    )
    const bodyNode = createElement(
      View,
      {
        accessible: false,
        className: bodyClassName,
        style: [bodyDefaultStyle, styles?.body],
      } as ViewProps & { className?: string },
      renderTextContent(children, {
        className: contentClassName,
        style: [contentDefaultStyle, styles?.content],
      }),
    )
    const showFlowMeasure = active && contentHeight === null
    const contentWrapper = createElement(
      Animated.View,
      {
        pointerEvents: active ? 'auto' : 'none',
        accessibilityElementsHidden: !active,
        importantForAccessibility: active ? 'auto' : 'no-hide-descendants',
        style: [
          {
            overflow: 'hidden',
            backgroundColor: theme.semantic.colorSurfaceElevated,
          },
          showFlowMeasure ? { opacity: 1 } : animatedContainerStyle,
        ],
      },
      showFlowMeasure
        ? createElement(
            View,
            {
              key: 'flow-measure',
              collapsable: false,
              onLayout: handleContentLayout,
            } as ViewProps,
            bodyNode,
          )
        : createElement(
            View,
            {
              key: 'measure',
              collapsable: false,
              onLayout: handleContentLayout,
              style: measureStyle,
            } as ViewProps,
            bodyNode,
          ),
    )

    return createElement(
      View,
      {
        ref,
        className: rootClassName,
        style: [{ alignSelf: 'stretch', opacity: isDisabled ? 0.4 : 1 }, styles?.root, style],
      } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
      headerNode,
      contentWrapper,
    )
  },
)

CollapseItem.displayName = 'CollapseItem'
