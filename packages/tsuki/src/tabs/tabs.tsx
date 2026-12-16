import {
  Children,
  createElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ComponentRef, ReactElement, ReactNode, RefAttributes } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import type { LayoutChangeEvent, ScrollView as ScrollViewComponent, ViewProps } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { PressableRuntime } from '../pressable/pressable'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { useMotionConfig } from '../motion/useMotionConfig'
import { useMotionValue } from '../motion/useMotionValue'
import { TabPane } from './tab-pane'
import type { TabsItem, TabsProps, TabsValue } from './types'
import {
  getTabClassName,
  getTabLabelClassName,
  getTabsIndicatorClassName,
  getTabsListClassName,
  getTabsRootClassName,
} from './style'

interface NormalizedTab extends TabsItem {
  key: string
  panelID: string
  tabID: string
}

interface TabLayout {
  x: number
  width: number
}

type ViewWithClassName = ViewProps & { className?: string }

function getValueKey(value: TabsValue): string {
  const key = typeof value === 'number' && Object.is(value, -0) ? '-0' : String(value)
  return `${typeof value}:${key}`
}

function isTabPaneElement(value: ReactNode): value is ReactElement<TabsItem> {
  return isValidElement<TabsItem>(value) && value.type === TabPane
}

function resolveInitialValue(
  items: readonly NormalizedTab[],
  defaultValue: TabsValue | undefined,
): TabsValue | undefined {
  const selectedDefault = items.find(
    (item) => Object.is(item.value, defaultValue) && !item.disabled,
  )
  return selectedDefault?.value ?? items.find((item) => !item.disabled)?.value
}

function getCenteredScrollOffset(
  layout: TabLayout,
  viewportWidth: number,
  contentWidth: number,
): number {
  const centered = layout.x + layout.width / 2 - viewportWidth / 2
  return Math.min(Math.max(centered, 0), Math.max(0, contentWidth - viewportWidth))
}

function renderBadge(
  badge: ReactNode,
  className: string,
  style: TabsItem['style'],
  testID: string,
) {
  if (badge === undefined || badge === null || badge === false) return null

  if (badge === true) {
    return createElement(View, {
      accessible: false,
      importantForAccessibility: 'no-hide-descendants',
      testID,
      className,
      style,
    } as ViewWithClassName)
  }

  if (
    typeof badge === 'string' ||
    typeof badge === 'number' ||
    typeof badge === 'bigint' ||
    Array.isArray(badge)
  ) {
    return createElement(
      View,
      { className, style, testID } as ViewWithClassName,
      renderTextContent(badge, {
        className: 'text-tsuki-tabs-badge-font-size font-semibold text-white',
      }),
    )
  }

  return createElement(View, { className, style, testID } as ViewWithClassName, badge)
}

const TabsRoot = forwardRef<ComponentRef<typeof View>, TabsProps>(function Tabs(
  {
    children,
    items,
    value,
    defaultValue,
    onChange,
    type = 'line',
    scrollable = false,
    disabled = false,
    className,
    classNames,
    style,
    styles,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const id = `tsuki-tabs-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const tabItems = useMemo<NormalizedTab[]>(() => {
    const sourceItems =
      items ??
      Children.toArray(children)
        .filter(isTabPaneElement)
        .map((pane) => pane.props)

    return sourceItems.map((item, index) => {
      const key = getValueKey(item.value)
      return {
        ...item,
        key,
        tabID: item.nativeID ?? `${id}-tab-${index}`,
        panelID: `${id}-panel-${index}`,
      }
    })
  }, [children, id, items])
  const controlled = value !== undefined
  const [internalValue, setInternalValue] = useState<TabsValue | undefined>(() =>
    resolveInitialValue(tabItems, defaultValue),
  )
  const initialValueResolved = useRef(internalValue !== undefined)
  const initialDefaultValue = useRef(defaultValue)
  const activeValue = controlled ? value : internalValue
  const activeItem = tabItems.find((item) => Object.is(item.value, activeValue))
  const activeIndex = activeItem ? tabItems.indexOf(activeItem) : -1
  const [layouts, setLayouts] = useState<Map<string, TabLayout>>(() => new Map())
  const [viewportWidth, setViewportWidth] = useState(0)
  const [contentWidth, setContentWidth] = useState(0)
  const scrollRef = useRef<ScrollViewComponent>(null)
  const lastScrollOffset = useRef<number | null>(null)
  const indicatorInitialized = useRef(false)
  const { value: indicatorX, animateTo: animateIndicatorX } = useMotionValue(0)
  const { value: indicatorWidth, animateTo: animateIndicatorWidth } = useMotionValue(0)
  const { shouldAnimate } = useMotionConfig()
  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
  }))
  const activeLayout = activeItem ? layouts.get(activeItem.key) : undefined

  useEffect(() => {
    if (controlled) return

    const current = tabItems.find((item) => Object.is(item.value, internalValue) && !item.disabled)
    if (current) {
      initialValueResolved.current = true
      return
    }

    const fallback = resolveInitialValue(
      tabItems,
      initialValueResolved.current ? undefined : initialDefaultValue.current,
    )
    if (fallback === undefined) {
      if (tabItems.length === 0 || tabItems.every((item) => item.disabled))
        setInternalValue(undefined)
      return
    }

    initialValueResolved.current = true
    if (!Object.is(fallback, internalValue)) setInternalValue(fallback)
  }, [controlled, internalValue, tabItems])

  const handleSelect = useCallback(
    (nextValue: TabsValue) => {
      const item = tabItems.find((candidate) => Object.is(candidate.value, nextValue))
      if (!item || disabled || item.disabled || Object.is(activeValue, nextValue)) return

      if (!controlled) {
        initialValueResolved.current = true
        setInternalValue(nextValue)
      }
      onChange?.(nextValue)
    },
    [activeValue, controlled, disabled, onChange, tabItems],
  )

  const handleTabLayout = useCallback((key: string, event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout
    if (!Number.isFinite(x) || !Number.isFinite(width) || width <= 0) return

    setLayouts((current) => {
      const previous = current.get(key)
      if (previous?.x === x && previous.width === width) return current

      const next = new Map(current)
      next.set(key, { x, width })
      return next
    })
  }, [])

  const handleViewportLayout = useCallback((event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout
    if (Number.isFinite(width)) setViewportWidth((current) => (current === width ? current : width))
  }, [])

  const handleContentSizeChange = useCallback((width: number) => {
    if (Number.isFinite(width)) setContentWidth((current) => (current === width ? current : width))
  }, [])

  useLayoutEffect(() => {
    if (type !== 'line' || !activeLayout) return

    if (!indicatorInitialized.current) {
      indicatorX.set(activeLayout.x)
      indicatorWidth.set(activeLayout.width)
      indicatorInitialized.current = true
      return
    }

    animateIndicatorX(activeLayout.x)
    animateIndicatorWidth(activeLayout.width)
  }, [activeLayout, animateIndicatorWidth, animateIndicatorX, indicatorWidth, indicatorX, type])

  useEffect(() => {
    if (!scrollable) {
      lastScrollOffset.current = null
      return
    }
    if (!activeLayout || viewportWidth <= 0 || contentWidth <= 0) return

    const offset = getCenteredScrollOffset(activeLayout, viewportWidth, contentWidth)
    if (lastScrollOffset.current === offset) return

    lastScrollOffset.current = offset
    scrollRef.current?.scrollTo({ x: offset, y: 0, animated: shouldAnimate })
  }, [activeIndex, activeLayout, contentWidth, scrollable, shouldAnimate, viewportWidth])

  const rootClassName = semanticClassName(classNames, 'root', getTabsRootClassName(), className)
  const tabListClassName = semanticClassName(classNames, 'tabList', getTabsListClassName(type))
  const labelBase = (item: NormalizedTab, selected: boolean, itemDisabled: boolean) =>
    semanticClassName(
      classNames,
      'label',
      getTabLabelClassName(type, selected, itemDisabled),
      item.classNames?.label,
    )

  const tabHeaders = tabItems.map((item, index) => {
    const selected = Object.is(item.value, activeValue)
    const itemDisabled = disabled || item.disabled === true
    const tabClassName = semanticClassName(
      classNames,
      'tab',
      getTabClassName(type, selected, itemDisabled, scrollable),
      [item.classNames?.tab, item.className],
    )
    const labelClassName = labelBase(item, selected, itemDisabled)
    const badgeClassName = semanticClassName(
      classNames,
      'badge',
      item.badge === true
        ? 'h-1.5 w-1.5 rounded-full bg-tsuki-danger'
        : typeof item.badge === 'string' ||
            typeof item.badge === 'number' ||
            typeof item.badge === 'bigint' ||
            Array.isArray(item.badge)
          ? 'min-h-4 min-w-4 items-center justify-center rounded-full bg-tsuki-danger px-1'
          : 'flex-row items-center justify-center',
      item.classNames?.badge,
    )

    return (
      <PressableRuntime
        key={item.key}
        nativeID={item.tabID}
        testID={item.testID ?? `tabs-tab-${index}`}
        accessibilityLabel={item.accessibilityLabel}
        accessibilityHint={item.accessibilityHint}
        accessibilityRole="tab"
        accessibilityState={{
          ...item.accessibilityState,
          selected,
          disabled: itemDisabled,
        }}
        disabled={itemDisabled}
        onPress={() => handleSelect(item.value)}
        onLayout={(event) => handleTabLayout(item.key, event)}
        feedback={{ mode: 'opacity' }}
        className={tabClassName}
        style={[
          selected && type !== 'line'
            ? {
                backgroundColor: theme.components.Tabs.activeBackgroundColor,
                ...(theme.scheme === 'dark'
                  ? {
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: 'rgba(255, 255, 255, 0.12)',
                    }
                  : undefined),
              }
            : undefined,
          styles?.tab,
          item.styles?.tab,
          item.style,
        ]}
      >
        {renderTextContent(item.label, {
          className: labelClassName,
          style: [styles?.label, item.styles?.label],
        })}
        {renderBadge(
          item.badge,
          badgeClassName,
          [styles?.badge, item.styles?.badge],
          `tabs-badge-${index}`,
        )}
      </PressableRuntime>
    )
  })

  const indicator =
    type === 'line' && activeLayout
      ? createElement(Animated.View, {
          pointerEvents: 'none',
          testID: 'tabs-indicator',
          className: semanticClassName(classNames, 'indicator', getTabsIndicatorClassName()),
          style: [styles?.indicator, indicatorStyle],
        } as ViewWithClassName)
      : null

  const tabListContent = scrollable ? (
    <ScrollView
      ref={scrollRef}
      horizontal
      onLayout={handleViewportLayout}
      onContentSizeChange={handleContentSizeChange}
      showsHorizontalScrollIndicator={false}
      style={{ width: '100%' }}
      contentContainerStyle={{
        alignItems: 'stretch',
        flexDirection: 'row',
        position: 'relative',
      }}
      testID="tabs-scroll"
    >
      {tabHeaders}
      {indicator}
    </ScrollView>
  ) : (
    <View style={{ alignItems: 'stretch', flex: 1, flexDirection: 'row', position: 'relative' }}>
      {tabHeaders}
      {indicator}
    </View>
  )

  const tabList = createTabList(
    tabListClassName,
    [
      type === 'line' ? undefined : { backgroundColor: theme.semantic.colorFill },
      styles?.tabList,
      scrollable ? { minHeight: 44, width: '100%' } : undefined,
    ],
    tabListContent,
  )
  const activePanel =
    activeItem?.children !== undefined
      ? createElement(
          View,
          {
            accessible: true,
            role: 'tabpanel',
            accessibilityLabelledBy: activeItem.tabID,
            nativeID: activeItem.panelID,
            className: semanticClassName(
              classNames,
              'panel',
              'w-full py-3',
              activeItem.classNames?.panel,
            ),
            style: [styles?.panel, activeItem.styles?.panel],
            testID:
              typeof viewProps.testID === 'string' ? `${viewProps.testID}-panel` : 'tabs-panel',
          } as ViewWithClassName,
          renderTextContent(activeItem.children),
        )
      : null
  const rootProps = {
    ...viewProps,
    ref,
    className: rootClassName,
    style: [styles?.root, style],
  } as ViewWithClassName & RefAttributes<ComponentRef<typeof View>>

  return (
    <View {...rootProps}>
      {tabList}
      {activePanel}
    </View>
  )
})

function createTabList(className: string, style: TabsProps['style'], children: ReactNode) {
  const props = {
    accessible: true,
    accessibilityRole: 'tablist' as const,
    className,
    style,
    testID: 'tabs-tab-list',
  } as ViewWithClassName
  return <View {...props}>{children}</View>
}

export const Tabs = Object.assign(TabsRoot, { TabPane })

Tabs.displayName = 'Tabs'
