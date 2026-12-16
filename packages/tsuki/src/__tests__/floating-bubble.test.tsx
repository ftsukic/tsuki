import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { createRef } from 'react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Gesture } from 'react-native-gesture-handler'
import { withSpring } from 'react-native-reanimated'
import { StyleSheet } from 'react-native'
import type { PanGestureInstance } from '../gesture/types'
import { FloatingBubble, TsukiProvider } from '..'
import type { FloatingBubbleProps, FloatingBubbleRef } from '..'

let capturedPan: PanGestureInstance | undefined

function wrapper(props: FloatingBubbleProps = {}) {
  return render(
    <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
      <FloatingBubble testID="bubble" containerSize={{ width: 300, height: 500 }} {...props} />
    </TsukiProvider>,
  )
}

function getPan() {
  if (!capturedPan) throw new Error('Pan gesture was not captured')
  return capturedPan
}

function gestureEvent(translationX = 0, translationY = 0) {
  return { translationX, translationY, velocityX: 0, velocityY: 0 } as Parameters<
    NonNullable<PanGestureInstance['handlers']['onStart']>
  >[0]
}

beforeEach(() => {
  capturedPan = undefined
  const createPan = Gesture.Pan.bind(Gesture)
  jest.spyOn(Gesture, 'Pan').mockImplementation(() => {
    const pan = createPan()
    capturedPan = pan as PanGestureInstance
    return pan
  })
})

afterEach(() => {
  cleanup()
  jest.restoreAllMocks()
})

function translation(testID = 'bubble') {
  const style = screen.getByTestId(testID).parent?.props.style
  const transform = Array.isArray(style)
    ? style.flatMap((value) => value?.transform ?? [])
    : (style?.transform ?? [])
  return transform
}

it('applies the animated position to an outer Reanimated Animated.View', async () => {
  await wrapper({ defaultOffset: { x: 40, y: 70 }, magnetic: 'none' })
  const source = readFileSync(join(__dirname, '../floating-bubble/floating-bubble.tsx'), 'utf8')

  expect(source).toMatch(
    /createElement\(\s*Animated\.View,\s*\{[\s\S]*?style:\s*\[bubbleDefaultStyle,\s*animatedStyle,/,
  )
  expect(translation()).toEqual([{ translateX: 40 }, { translateY: 70 }])
})

it('keeps short custom children inside the default circular size', async () => {
  await wrapper({ children: '+' })
  const bubble = screen.getByTestId('bubble')

  expect(StyleSheet.flatten(bubble.parent?.props.style)).toMatchObject({
    width: 56,
    height: 56,
    minWidth: 56,
    minHeight: 56,
  })
  expect(StyleSheet.flatten(bubble.props.style)).toMatchObject({
    minWidth: 56,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
  })
})

it('initializes from defaultOffset on the first render and ignores later defaultOffset changes', async () => {
  const view = await wrapper({ defaultOffset: { x: 40, y: 70 }, magnetic: 'none' })
  expect(translation()).toEqual([{ translateX: 40 }, { translateY: 70 }])
  await view.rerender(
    <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
      <FloatingBubble
        testID="bubble"
        containerSize={{ width: 300, height: 500 }}
        defaultOffset={{ x: 180, y: 210 }}
        magnetic="none"
      />
    </TsukiProvider>,
  )
  expect(translation()).toEqual([{ translateX: 40 }, { translateY: 70 }])
})

it('synchronizes controlled coordinates only when their numeric values change', async () => {
  const tree = (offset: { x: number; y: number }) => (
    <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
      <FloatingBubble
        testID="bubble"
        containerSize={{ width: 300, height: 500 }}
        offset={offset}
        magnetic="none"
      />
    </TsukiProvider>
  )
  const view = await render(tree({ x: 30, y: 40 }))
  await view.rerender(tree({ x: 30, y: 40 }))
  expect(translation()).toEqual([{ translateX: 30 }, { translateY: 40 }])
  await view.rerender(tree({ x: 100, y: 120 }))
  await view.rerender(tree({ x: 100, y: 120 }))
  expect(translation()).toEqual([{ translateX: 100 }, { translateY: 120 }])
})

it('clamps its initial offset to the available gap bounds', async () => {
  await wrapper({
    defaultOffset: { x: 500, y: -10 },
    gap: { left: 12, right: 18, top: 20, bottom: 24 },
  })
  expect(translation()).toEqual([{ translateX: 226 }, { translateY: 20 }])
})

it.each([
  { disabled: false, draggable: false, pressed: true },
  { disabled: true, draggable: true, pressed: false },
])(
  'keeps tap behavior correct for $disabled disabled and $draggable draggable',
  async (options) => {
    const onPress = jest.fn()
    await wrapper({ ...options, onPress })
    // eslint-disable-next-line testing-library/no-await-sync-events
    await fireEvent.press(screen.getByTestId('bubble'))
    expect(onPress).toHaveBeenCalledTimes(options.pressed ? 1 : 0)
  },
)

it('snaps to the nearest horizontal edge and reports only the settled offset', async () => {
  const spring = withSpring as jest.Mock
  spring.mockClear()
  const onOffsetChange = jest.fn()
  await wrapper({ defaultOffset: { x: 110, y: 100 }, magnetic: 'x', onOffsetChange })
  const pan = getPan()
  await act(async () => {
    pan.handlers.onStart?.(gestureEvent())
    pan.handlers.onUpdate?.(gestureEvent(16, 2))
    expect(onOffsetChange).not.toHaveBeenCalled()
    pan.handlers.onEnd?.(gestureEvent(16, 2), true)
    await Promise.resolve()
  })
  expect(onOffsetChange).toHaveBeenCalledTimes(1)
  expect(onOffsetChange).toHaveBeenCalledWith({ x: 228, y: 102 }, { side: 'right' })
  expect(spring).not.toHaveBeenCalled()
})

it('collapses from a docked edge and expands on tap without invoking business onPress', async () => {
  const onPress = jest.fn()
  const onCollapsedChange = jest.fn()
  await wrapper({
    defaultOffset: { x: 16, y: 100 },
    collapsible: true,
    magnetic: 'x',
    onPress,
    onCollapsedChange,
  })
  // RNTL's async render harness requires awaiting this sync event to avoid overlapping act scopes.
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.press(screen.getByTestId('bubble'))
  expect(onPress).toHaveBeenCalledTimes(1)
  const pan = getPan()
  await act(async () => {
    pan.handlers.onStart?.(gestureEvent())
    pan.handlers.onUpdate?.(gestureEvent(-40, 0))
    pan.handlers.onEnd?.(gestureEvent(-40, 0), true)
    await Promise.resolve()
  })
  expect(onCollapsedChange).toHaveBeenCalledWith(true)
  expect(screen.getByTestId('bubble').props.accessibilityState.expanded).toBe(false)
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.press(screen.getByTestId('bubble'))
  expect(onCollapsedChange).toHaveBeenLastCalledWith(false)
  expect(onPress).toHaveBeenCalledTimes(1)
})

it('supports imperative positioning and preserves the accessibility role', async () => {
  const ref = createRef<FloatingBubbleRef>()
  const view = await render(
    <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
      <FloatingBubble
        ref={ref}
        testID="bubble"
        containerSize={{ width: 300, height: 500 }}
        accessibilityLabel="Feedback"
        accessibilityRole="button"
      />
    </TsukiProvider>,
  )
  expect(screen.getByTestId('bubble').props.accessibilityLabel).toBe('Feedback')
  expect(screen.getByTestId('bubble').props.accessibilityRole).toBe('button')
  await act(async () => {
    ref.current?.setOffset({ x: 24, y: 32 }, { animated: false })
  })
  await view.rerender(
    <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
      <FloatingBubble
        ref={ref}
        testID="bubble"
        containerSize={{ width: 300, height: 500 }}
        accessibilityLabel="Feedback"
        accessibilityRole="button"
      />
    </TsukiProvider>,
  )
  expect(translation()).toEqual([{ translateX: 24 }, { translateY: 32 }])
})

it('renders nested primitive text inside a Text node', async () => {
  await wrapper({ children: ['Help ', ['desk', 2n]] })
  expect(screen.getByText('Help desk2')).toBeOnTheScreen()
})
