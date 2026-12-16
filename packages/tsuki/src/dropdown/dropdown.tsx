import { createElement, useCallback, useEffect, useRef, useState } from 'react'
import type { LayoutChangeEvent, View as NativeView, ViewProps, PressableProps } from 'react-native'
import { Pressable, ScrollView, View } from 'react-native'
import { FloatingBubbleTransition } from '../floating/bubble-transition'
import { FloatingTrigger } from '../floating/trigger'
import { useFloating } from '../floating/useFloating'
import { MOTION_EASING } from '../motion/easing'
import { OverlayPortal } from '../overlay/overlay-portal'
import type { OverlayTransitionConfig } from '../overlay/transition/types'
import { cn } from '../style/cn'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import type { DropdownOption, DropdownProps } from './types'

const DROPDOWN_TRANSITION: OverlayTransitionConfig = {
  content: {
    preset: 'scale-fade',
    enter: { duration: 160, easing: MOTION_EASING.standard },
    exit: { duration: 120, easing: MOTION_EASING.accelerate },
  },
}

const ITEM_CLASS = 'min-h-11 flex-row items-center gap-3 px-3 py-2'

export function Dropdown({
  children,
  content,
  options = [],
  selectedValue,
  onSelect,
  renderOption,
  showDivider = false,
  empty = 'No options',
  visible,
  defaultVisible = false,
  onVisibleChange,
  trigger = 'press',
  disabled = false,
  asChild = false,
  placement = 'bottom',
  offset = 6,
  collisionPadding = 8,
  avoidCollisions = true,
  scrollBehavior = 'follow',
  repositionKey,
  matchTriggerWidth = true,
  maxHeight = 240,
  closeOnSelect = true,
  closeOnPressOutside = true,
  closeOnBack = true,
  afterOpen,
  afterClose,
  className,
  classNames,
  style,
  styles,
  testID,
}: DropdownProps) {
  const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible)
  const isControlled = visible !== undefined
  const isVisible = isControlled ? visible : uncontrolledVisible
  const [overlayMounted, setOverlayMounted] = useState(isVisible)
  const [anchorWidth, setAnchorWidth] = useState<number>()
  if (isVisible && !overlayMounted) setOverlayMounted(true)

  const anchorRef = useRef<NativeView>(null)
  const requestVisible = useCallback(
    (nextVisible: boolean) => {
      if (nextVisible === isVisible) return
      if (!isControlled) setUncontrolledVisible(nextVisible)
      onVisibleChange?.(nextVisible)
    },
    [isControlled, isVisible, onVisibleChange],
  )
  const handleClose = useCallback(() => requestVisible(false), [requestVisible])
  const floating = useFloating({
    anchorRef,
    enabled: isVisible,
    mounted: overlayMounted,
    placement,
    offset,
    collisionPadding,
    avoidCollisions,
    repositionKey,
    destination: 'root',
  })
  const onAnchorLayout = floating.onAnchorLayout

  useEffect(() => {
    const scope = floating.scrollScope
    if (!isVisible || !scope) return
    if (scrollBehavior === 'dismiss') return scope.subscribeScroll(handleClose)
    return scope.subscribeScrollEnd(floating.reposition)
  }, [floating.reposition, floating.scrollScope, handleClose, isVisible, scrollBehavior])

  const handleAnchorLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (matchTriggerWidth) setAnchorWidth(event.nativeEvent.layout.width)
      onAnchorLayout()
    },
    [matchTriggerWidth, onAnchorLayout],
  )
  const handleExited = useCallback(() => {
    setOverlayMounted(false)
    afterClose?.()
  }, [afterClose])
  const handleSelect = useCallback(
    (option: DropdownOption, index: number) => {
      if (disabled || option.disabled) return
      option.onPress?.()
      onSelect?.(option, index)
      if (closeOnSelect) requestVisible(false)
    },
    [closeOnSelect, disabled, onSelect, requestVisible],
  )

  const outsideMask = closeOnPressOutside ? (
    <Pressable
      accessibilityElementsHidden
      accessible={false}
      onPress={handleClose}
      pointerEvents="auto"
      style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      testID="tsuki-dropdown-outside"
    />
  ) : undefined
  const anchorProps = {
    className: semanticClassName(classNames, 'root', 'self-start', className),
    collapsable: false,
    onLayout: handleAnchorLayout,
    onTouchMove: floating.onAnchorTouchMove,
    ref: anchorRef,
    style: [styles?.root, style],
    testID,
  }

  const panelContent =
    content !== undefined
      ? content
      : options.length
        ? options.map((option, index) => {
            const selected = option.selected ?? Object.is(option.value, selectedValue)
            const rowClassName = semanticClassName(classNames, 'item', [
              ITEM_CLASS,
              selected ? 'bg-tsuki-primary/10' : undefined,
              option.disabled || disabled ? 'opacity-50' : undefined,
            ])
            const labelClassName = semanticClassName(classNames, 'label', [
              'text-tsuki-dropdown-label-font-size',
              option.danger
                ? 'text-tsuki-danger'
                : selected
                  ? 'font-semibold text-tsuki-primary'
                  : 'text-tsuki-foreground',
            ])
            const leading =
              option.icon == null || option.icon === false
                ? null
                : createElement(
                    View,
                    {
                      className: semanticClassName(classNames, 'icon', 'shrink-0'),
                      style: styles?.icon,
                    } as ViewProps & { className?: string },
                    renderTextContent(option.icon),
                  )
            const label = renderTextContent(option.label, {
              className: labelClassName,
              style: styles?.label,
            })
            const description =
              option.description == null
                ? null
                : renderTextContent(option.description, {
                    className: semanticClassName(
                      classNames,
                      'description',
                      'text-tsuki-dropdown-description-font-size text-tsuki-muted',
                    ),
                    style: styles?.description,
                  })
            const extra =
              option.extra == null || option.extra === false
                ? null
                : createElement(
                    View,
                    {
                      className: semanticClassName(classNames, 'extra', 'ml-auto shrink-0'),
                      style: styles?.extra,
                    } as ViewProps & { className?: string },
                    renderTextContent(option.extra),
                  )
            const customRow = renderOption?.(option, index)
            const defaultRow = (
              <>
                {leading}
                {createElement(
                  View,
                  { className: 'min-w-0 flex-1' } as ViewProps & { className?: string },
                  label,
                  description,
                )}
                {extra}
              </>
            )
            const row = renderOption ? renderTextContent(customRow) : defaultRow
            return (
              <View key={`${String(option.value)}-${index}`}>
                <Pressable
                  {...({
                    accessibilityRole: 'menuitem',
                    accessibilityState: {
                      disabled: disabled || Boolean(option.disabled),
                      selected,
                    },
                    className: rowClassName,
                    disabled: disabled || option.disabled,
                    onPress: () => handleSelect(option, index),
                    style: styles?.item,
                  } as PressableProps & { className?: string })}
                >
                  {row}
                </Pressable>
                {showDivider && index < options.length - 1
                  ? createElement(View, {
                      className: semanticClassName(classNames, 'divider', 'h-px bg-tsuki-border'),
                      style: styles?.divider,
                    } as ViewProps & { className?: string })
                  : null}
              </View>
            )
          })
        : renderTextContent(empty, {
            className: semanticClassName(
              classNames,
              'empty',
              'px-3 py-4 text-center text-tsuki-dropdown-empty-font-size text-tsuki-muted',
            ),
            style: styles?.empty,
          })

  const panelProps = {
    accessibilityRole: 'menu' as const,
    onLayout: floating.onContentLayout,
    pointerEvents: isVisible && floating.position ? ('auto' as const) : ('none' as const),
    className: cn(
      'max-w-full overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface-elevated',
      classNames?.content,
    ),
    style: [
      {
        width: matchTriggerWidth ? anchorWidth : undefined,
        maxHeight,
        boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
      },
      styles?.content,
    ],
    testID: 'tsuki-dropdown-content',
  }
  const listProps = {
    className: semanticClassName(classNames, 'list', 'self-stretch'),
    nestedScrollEnabled: true,
    keyboardShouldPersistTaps: 'handled' as const,
    showsVerticalScrollIndicator: false,
    style: [{ maxHeight }, styles?.list],
    testID: 'tsuki-dropdown-list',
  }

  return (
    <>
      {createElement(
        View,
        anchorProps,
        trigger === 'manual' ? (
          children
        ) : (
          <FloatingTrigger
            accessibilityHint="Opens a menu. Tap outside or press Back to close."
            asChild={asChild}
            disabled={disabled}
            expanded={isVisible}
            onPress={() => requestVisible(!isVisible)}
          >
            {children}
          </FloatingTrigger>
        ),
      )}
      <OverlayPortal
        backBehavior={closeOnBack ? 'dismiss' : 'consume'}
        mask={outsideMask}
        onBack={closeOnBack ? handleClose : undefined}
        onEntered={afterOpen}
        onExited={handleExited}
        ready={floating.position !== null}
        transition={DROPDOWN_TRANSITION}
        visible={isVisible}
      >
        <FloatingBubbleTransition
          anchorScrollOffset={floating.scrollOffset}
          followScroll={scrollBehavior === 'follow'}
          pointerEvents="box-none"
          position={floating.position}
          enterScale={1}
          exitScale={1}
          scrollOffsets={floating.scrollScope?.offsets}
          testID="tsuki-dropdown-positioner"
        >
          {createElement(
            View,
            panelProps,
            <ScrollView {...listProps}>{renderTextContent(panelContent)}</ScrollView>,
          )}
        </FloatingBubbleTransition>
      </OverlayPortal>
    </>
  )
}
