/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { createRef } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { Pressable, StyleSheet, Text as NativeText } from 'react-native'
import { Gesture } from 'react-native-gesture-handler'
import * as Reanimated from 'react-native-reanimated'
import * as Worklets from 'react-native-worklets'
import { MOTION_EASING } from '../motion/easing'
import {
  ConfigProvider,
  SwipeCell,
  SwipeCellAction,
  SwipeCellGroup,
  TsukiProvider,
  serializeTheme,
  useTsukiTheme,
} from '..'
import type { ResolvedTheme, SwipeCellRef } from '..'
import type { PanGestureInstance } from '../gesture/types'

interface RenderedNode {
  type?: unknown
  props?: Record<string, unknown>
  children?: unknown[]
}

function collectNativeTreeNodes(root: unknown): RenderedNode[] {
  if (typeof root !== 'object' || root === null) return []
  const node = root as RenderedNode
  return [node, ...(node.children ?? []).flatMap(collectNativeTreeNodes)]
}

function flatten(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
}

let panInstances: PanGestureInstance[] = []

function getPan(index = -1) {
  const pan = panInstances.at(index)
  if (!pan) throw new Error('Pan gesture was not captured')
  return pan
}

function panEvent(values: Partial<{ translationX: number; velocityX: number }> = {}) {
  return {
    state: 4,
    translationX: 0,
    translationY: 0,
    velocityX: 0,
    velocityY: 0,
    ...values,
  } as Parameters<NonNullable<PanGestureInstance['handlers']['onStart']>>[0]
}

const withTiming = Reanimated.withTiming as jest.Mock

beforeEach(() => {
  panInstances = []
  jest
    .spyOn(Worklets, 'scheduleOnUI')
    .mockImplementation(((worklet: (...args: unknown[]) => void, ...args: unknown[]) =>
      worklet(...args)) as typeof Worklets.scheduleOnUI)
  const createPan = Gesture.Pan.bind(Gesture)
  jest.spyOn(Gesture, 'Pan').mockImplementation(() => {
    const pan = createPan()
    panInstances.push(pan as PanGestureInstance)
    return pan
  })
})

afterEach(() => {
  cleanup()
  jest.restoreAllMocks()
})

async function measureAction(testID: string, side: 'left' | 'right', width = 80) {
  await act(async () => {
    screen
      .getByTestId(`${testID}-${side}-action`, { includeHiddenElements: true })
      .props.onLayout({ nativeEvent: { layout: { width, height: 44, x: 0, y: 0 } } })
  })
}

function motionTransform(testID: string) {
  const style = flatten(screen.getByTestId(`${testID}-motion`).props.style)
  const transform = style.transform as Array<Record<string, number>> | undefined
  return transform?.[0]?.translateX
}

function currentMotionTranslation(updater: () => unknown) {
  const style = updater() as { transform?: Array<Record<string, number>> }
  return style.transform?.[0]?.translateX
}

function reducedMotionWrapper(children: React.ReactNode) {
  return <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>{children}</TsukiProvider>
}

describe('SwipeCell v2', () => {
  it('uses a full-size overlay for action press feedback without fading the action body', async () => {
    const onPress = jest.fn()
    const observedPressedStates: boolean[] = []
    await render(
      reducedMotionWrapper(
        <SwipeCellAction
          testID="action-feedback"
          testOnly_pressed
          className="custom-action"
          style={(state) => {
            observedPressedStates.push(state.pressed)
            return { marginTop: state.pressed ? 2 : 0 }
          }}
          onPress={onPress}
        >
          Unread
        </SwipeCellAction>,
      ),
    )

    const action = screen.getByRole('button', { name: 'Unread' })
    expect(action.props.accessibilityRole).toBe('button')
    expect(action.props.className).toContain('custom-action')
    expect(flatten(action.props.style)).toMatchObject({
      position: 'relative',
      overflow: 'hidden',
      marginTop: 2,
    })
    expect(flatten(action.props.style).opacity).toBeUndefined()
    expect(observedPressedStates).toContain(true)

    const overlay = screen.getByTestId('tsuki-press-feedback-overlay', {
      includeHiddenElements: true,
    })
    expect(flatten(overlay.props.style)).toMatchObject({
      ...StyleSheet.absoluteFill,
      backgroundColor: 'rgba(0, 0, 0, 0.14)',
    })
    await fireEvent.press(action)
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('renders actions, supports the legacy label field, and safely renders content text', async () => {
    const onDelete = jest.fn()
    await render(
      reducedMotionWrapper(
        <SwipeCell
          testID="cell"
          closeOnActionPress
          rightActions={[
            {
              key: 'unread',
              text: 'Mark unread',
              icon: <NativeText>◷</NativeText>,
              color: 'primary',
              onPress: jest.fn(),
            },
            { key: 'delete', label: 'Delete', color: 'danger', onPress: onDelete },
          ]}
        >
          {'Safe '}
          {2}
        </SwipeCell>,
      ),
    )
    expect(screen.getByTestId('cell')).toBeTruthy()
    expect(screen.getByText('Safe 2')).toBeOnTheScreen()
    expect(screen.getByText('Mark unread', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.getByText('Delete', { includeHiddenElements: true })).toBeOnTheScreen()
    expect(screen.getByText('◷', { includeHiddenElements: true })).toBeOnTheScreen()
    const actionButtons = screen.getAllByRole('button', { includeHiddenElements: true })
    expect(actionButtons.length).toBeGreaterThanOrEqual(2)
  })

  it('opens and closes through imperative ref, exposes callbacks, and delivers action presses', async () => {
    const ref = createRef<SwipeCellRef>()
    const onOpen = jest.fn()
    const onClose = jest.fn()
    const onDelete = jest.fn()
    await render(
      reducedMotionWrapper(
        <SwipeCell
          ref={ref}
          testID="cell"
          closeOnActionPress
          onOpen={onOpen}
          onClose={onClose}
          rightActions={[{ key: 'delete', text: 'Delete', color: 'danger', onPress: onDelete }]}
        >
          <NativeText>Conversation</NativeText>
        </SwipeCell>,
      ),
    )
    await measureAction('cell', 'right', 80)
    expect(ref.current).toMatchObject({
      open: expect.any(Function),
      close: expect.any(Function),
      measure: expect.any(Function),
    })
    await act(async () => {
      ref.current?.open('right')
    })
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(motionTransform('cell')).toBe(-80)
    expect(screen.getByText('Delete').props.accessibilityRole).toBeUndefined()
    await fireEvent.press(screen.getByText('Delete'))
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(motionTransform('cell')).toBe(0)

    await act(async () => {
      ref.current?.open('right')
    })
    expect(onOpen).toHaveBeenCalledTimes(2)
    await act(async () => {
      ref.current?.close()
    })
    expect(onClose).toHaveBeenCalledTimes(2)
    expect(motionTransform('cell')).toBe(0)
  })

  it('keeps the row open after action press when closeOnActionPress is false', async () => {
    const ref = createRef<SwipeCellRef>()
    const onPress = jest.fn()
    const onClose = jest.fn()
    await render(
      reducedMotionWrapper(
        <SwipeCell
          ref={ref}
          testID="cell"
          closeOnActionPress={false}
          onClose={onClose}
          rightActions={[{ key: 'pin', text: 'Pin', color: 'primary', onPress }]}
        >
          <NativeText>Row</NativeText>
        </SwipeCell>,
      ),
    )
    await measureAction('cell', 'right')
    await act(async () => {
      ref.current?.open('right')
    })
    await fireEvent.press(screen.getByText('Pin'))
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
    expect(motionTransform('cell')).toBe(-80)
  })

  it('supports left and right drag gestures and relies on settle duration only when motion is enabled', async () => {
    const ref = createRef<SwipeCellRef>()
    const onOpen = jest.fn()
    const onClose = jest.fn()
    await render(
      reducedMotionWrapper(
        <SwipeCell
          ref={ref}
          testID="cell"
          onOpen={onOpen}
          onClose={onClose}
          leftActions={[{ key: 'pin', text: 'Pin', color: 'primary' }]}
          rightActions={[{ key: 'delete', text: 'Delete', color: 'danger' }]}
        >
          <NativeText>Drag me</NativeText>
        </SwipeCell>,
      ),
    )
    await measureAction('cell', 'left', 70)
    await measureAction('cell', 'right', 90)
    withTiming.mockClear()
    const pan = getPan()
    await act(async () => {
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: -60 }))
      pan.handlers.onEnd?.(panEvent({ translationX: -60, velocityX: -600 }), true)
      await Promise.resolve()
    })
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(motionTransform('cell')).toBe(-90)
    expect(withTiming).not.toHaveBeenCalled()

    await act(async () => {
      ref.current?.close()
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: 80 }))
      pan.handlers.onEnd?.(panEvent({ translationX: 80, velocityX: 600 }), true)
      await Promise.resolve()
    })
    expect(onOpen).toHaveBeenLastCalledWith()
    expect(motionTransform('cell')).toBe(70)

    await act(async () => {
      ref.current?.close()
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: 5 }))
      pan.handlers.onEnd?.(panEvent({ translationX: 5, velocityX: 0 }), true)
      await Promise.resolve()
    })
    expect(onClose).toHaveBeenCalled()
    expect(motionTransform('cell')).toBe(0)
  })

  it('uses theme animationDuration with durationScale and honors reduced motion', async () => {
    const originalTiming = withTiming.getMockImplementation()
    withTiming.mockClear()
    withTiming.mockImplementation(
      (target: number, _config: unknown, callback?: (finished: boolean) => void) => {
        callback?.(true)
        return target
      },
    )
    try {
      const ref = createRef<SwipeCellRef>()
      const onOpen = jest.fn()
      await render(
        <TsukiProvider
          theme={{
            motion: { reducedMotion: 'never', durationScale: 2 },
            components: { SwipeCell: { animationDuration: 120 } },
          }}
        >
          <SwipeCell
            ref={ref}
            testID="cell"
            onOpen={onOpen}
            rightActions={[{ key: 'delete', text: 'Delete', color: 'danger' }]}
          >
            <NativeText>Animated</NativeText>
          </SwipeCell>
        </TsukiProvider>,
      )
      await measureAction('cell', 'right', 80)
      await act(async () => {
        ref.current?.open('right')
        await Promise.resolve()
        await Promise.resolve()
      })
      expect(withTiming).toHaveBeenCalledWith(
        -80,
        {
          duration: 240,
          easing: MOTION_EASING.swipeOpen,
          reduceMotion: Reanimated.ReduceMotion.Never,
        },
        expect.any(Function),
      )
      expect(onOpen).toHaveBeenCalledTimes(1)
      withTiming.mockClear()
      await act(async () => {
        ref.current?.close()
        await Promise.resolve()
      })
      expect(withTiming).toHaveBeenCalledWith(
        0,
        {
          duration: 240,
          easing: MOTION_EASING.standard,
          reduceMotion: Reanimated.ReduceMotion.Never,
        },
        expect.any(Function),
      )
    } finally {
      if (originalTiming) withTiming.mockImplementation(originalTiming)
    }
  })

  it('uses the 300ms component default for SwipeCell animations', async () => {
    const ref = createRef<SwipeCellRef>()
    await render(
      <TsukiProvider theme={{ motion: { reducedMotion: 'never' } }}>
        <SwipeCell ref={ref} testID="default-duration" rightActions={[{ text: 'Delete' }]}>
          <NativeText>Default duration</NativeText>
        </SwipeCell>
      </TsukiProvider>,
    )
    await measureAction('default-duration', 'right', 80)
    withTiming.mockClear()
    await act(async () => ref.current?.open('right'))
    expect(withTiming).toHaveBeenCalledWith(
      -80,
      {
        duration: 300,
        easing: MOTION_EASING.swipeOpen,
        reduceMotion: Reanimated.ReduceMotion.Never,
      },
      expect.any(Function),
    )
  })

  it('uses per-action layer parallax, z-order, and bounce buffers', async () => {
    const ref = createRef<SwipeCellRef>()
    const element = reducedMotionWrapper(
      <SwipeCell
        ref={ref}
        testID="layer"
        rightActions={[
          { key: 'first', text: 'First' },
          { key: 'second', text: 'Second' },
          { key: 'third', text: 'Third' },
        ]}
      >
        <NativeText>Layered content</NativeText>
      </SwipeCell>,
    )
    const view = await render(element)
    await act(async () => {
      for (let index = 0; index < 3; index += 1) {
        screen
          .getByTestId(`layer-right-action-item-${index}`, { includeHiddenElements: true })
          .props.onLayout({
            nativeEvent: { layout: { width: 60, height: 44, x: 0, y: 0 } },
          })
      }
    })
    await measureAction('layer', 'right', 180)
    const pan = getPan()
    await act(async () => {
      ref.current?.open('right')
    })
    const offsets = [0, 1, 2].map((index) =>
      flatten(
        screen.getByTestId(`layer-right-action-item-${index}`, { includeHiddenElements: true })
          .props.style,
      ),
    )
    expect(offsets[0]).toMatchObject({ flexDirection: 'row', alignSelf: 'stretch' })
    expect(
      offsets.map((style) => (style.transform as Array<Record<string, number>>)[0].translateX),
    ).toEqual([0, 0, 0])
    expect(offsets.map((style) => style.zIndex)).toEqual([1, 2, 3])
    expect(
      screen.getByTestId('layer-right-action-item-0-bounce-buffer', { includeHiddenElements: true })
        .props.pointerEvents,
    ).toBe('none')

    await act(async () => {
      ref.current?.close()
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: -90 }))
    })
    await view.rerender(element)
    const halfOffsets = [0, 1, 2].map((index) => {
      const style = flatten(
        screen.getByTestId(`layer-right-action-item-${index}`, { includeHiddenElements: true })
          .props.style,
      )
      return (style.transform as Array<Record<string, number>>)[0].translateX
    })
    halfOffsets.forEach((offset, index) => expect(offset).toBeCloseTo([90, 60, 30][index], 5))
    await act(async () => {
      pan.handlers.onEnd?.(panEvent({ translationX: -90 }), true)
    })
    await view.rerender(element)
    expect(
      [0, 1, 2].map((index) => {
        const style = flatten(
          screen.getByTestId(`layer-right-action-item-${index}`, { includeHiddenElements: true })
            .props.style,
        )
        return (style.transform as Array<Record<string, number>>)[0].translateX
      }),
    ).toEqual([0, 0, 0])
  })

  it('uses a single push offset for every action instead of layer parallax', async () => {
    const ref = createRef<SwipeCellRef>()
    const element = reducedMotionWrapper(
      <SwipeCell
        ref={ref}
        testID="push"
        openStyleType="push"
        rightActions={[
          { key: 'one', text: 'One' },
          { key: 'two', text: 'Two' },
        ]}
      >
        <NativeText>Push content</NativeText>
      </SwipeCell>,
    )
    const view = await render(element)
    await measureAction('push', 'right', 160)
    const pan = getPan()
    await act(async () => {
      ref.current?.open('right')
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: 80 }))
    })
    await view.rerender(element)
    const offsets = [0, 1].map((index) => {
      const style = flatten(
        screen.getByTestId(`push-right-action-item-${index}`, { includeHiddenElements: true }).props
          .style,
      )
      return (style.transform as Array<Record<string, number>>)[0].translateX
    })
    expect(offsets).toEqual([80, 80])
  })

  it('keeps same-frame action measurements and anchors both action slots independently', async () => {
    const useAnimatedStyle = Reanimated.useAnimatedStyle as jest.Mock
    useAnimatedStyle.mockClear()
    const element = reducedMotionWrapper(
      <SwipeCell
        testID="both-sides"
        leftActions={[{ key: 'restore', text: 'Restore', width: 96 }]}
        rightActions={[
          { key: 'pin', text: 'Pin', width: 72 },
          { key: 'unread', text: 'Unread', width: 96 },
          { key: 'delete', text: 'Delete', width: 80 },
        ]}
      >
        <NativeText>Both sides</NativeText>
      </SwipeCell>,
    )
    await render(element)
    const leftSlot = screen.getByTestId('both-sides-left-action', { includeHiddenElements: true })
    const rightSlot = screen.getByTestId('both-sides-right-action', { includeHiddenElements: true })
    expect(flatten(leftSlot.props.style)).toMatchObject({
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
    })
    expect(flatten(rightSlot.props.style)).toMatchObject({
      position: 'absolute',
      right: 0,
      top: 0,
      bottom: 0,
    })

    await act(async () => {
      for (const [index, width] of [72, 96, 80].entries()) {
        screen
          .getByTestId(`both-sides-right-action-item-${index}`, { includeHiddenElements: true })
          .props.onLayout({ nativeEvent: { layout: { width, height: 44, x: 0, y: 0 } } })
      }
    })
    await measureAction('both-sides', 'right', 248)
    const pan = getPan()
    await act(async () => {
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: -124 }))
    })
    const actionStyles = useAnimatedStyle.mock.calls
      .map(([updater]) => (updater as () => { transform?: Array<Record<string, number>> })())
      .filter((style) => style.transform !== undefined)
    expect(actionStyles).toHaveLength(5)
    const offsets = actionStyles.slice(2).map((style) => style.transform?.[0]?.translateX)
    offsets.forEach((offset, index) => expect(offset).toBeCloseTo([124, 88, 40][index], 5))
  })

  it('truncates measured action widths when the action count shrinks', async () => {
    const ref = createRef<SwipeCellRef>()
    const threeActions = reducedMotionWrapper(
      <SwipeCell
        ref={ref}
        testID="resized"
        rightActions={[
          { key: 'one', text: 'One' },
          { key: 'two', text: 'Two' },
          { key: 'three', text: 'Three' },
        ]}
      >
        <NativeText>Resizable actions</NativeText>
      </SwipeCell>,
    )
    const view = await render(threeActions)
    await measureAction('resized', 'right', 180)
    await act(async () => {
      for (let index = 0; index < 3; index += 1) {
        screen
          .getByTestId(`resized-right-action-item-${index}`, { includeHiddenElements: true })
          .props.onLayout({
            nativeEvent: { layout: { width: 60, height: 44, x: 0, y: 0 } },
          })
      }
    })

    const twoActions = reducedMotionWrapper(
      <SwipeCell
        ref={ref}
        testID="resized"
        rightActions={[
          { key: 'one', text: 'One' },
          { key: 'two', text: 'Two' },
        ]}
      >
        <NativeText>Resizable actions</NativeText>
      </SwipeCell>,
    )
    await view.rerender(twoActions)
    await act(async () => {
      for (let index = 0; index < 2; index += 1) {
        screen
          .getByTestId(`resized-right-action-item-${index}`, { includeHiddenElements: true })
          .props.onLayout({
            nativeEvent: { layout: { width: 50, height: 44, x: 0, y: 0 } },
          })
      }
    })
    await act(async () => ref.current?.open('right'))
    expect(motionTransform('resized')).toBe(-100)
  })

  it('applies the 15 percent open threshold and settles a damped overshoot to the action edge', async () => {
    const ref = createRef<SwipeCellRef>()
    const useAnimatedStyle = Reanimated.useAnimatedStyle as jest.Mock
    useAnimatedStyle.mockClear()
    const element = reducedMotionWrapper(
      <SwipeCell ref={ref} testID="damped" rightActions={[{ key: 'delete', text: 'Delete' }]}>
        <NativeText>Row</NativeText>
      </SwipeCell>,
    )
    const view = await render(element)
    const motionStyleUpdater = useAnimatedStyle.mock.calls[0]?.[0] as (() => unknown) | undefined
    if (!motionStyleUpdater) throw new Error('SwipeCell motion style updater was not captured')
    await measureAction('damped', 'right', 100)
    const pan = getPan()
    await act(async () => {
      ref.current?.open('right')
      ref.current?.close()
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: -300 }))
    })
    expect(currentMotionTranslation(motionStyleUpdater)).toBe(-120)
    await view.rerender(element)
    await act(async () => {
      pan.handlers.onEnd?.(panEvent({ translationX: -300 }), true)
    })
    await view.rerender(element)
    expect(motionTransform('damped')).toBe(-100)
    await act(async () => ref.current?.close())
    await act(async () => {
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: -14 }))
      pan.handlers.onEnd?.(panEvent({ translationX: -14 }), true)
    })
    expect(motionTransform('damped')).toBe(0)
    await act(async () => {
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: -16 }))
      pan.handlers.onEnd?.(panEvent({ translationX: -16 }), true)
    })
    expect(motionTransform('damped')).toBe(-100)
    await view.rerender(element)
    await act(async () => {
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: 20 }))
      pan.handlers.onEnd?.(panEvent({ translationX: 20 }), true)
    })
    expect(motionTransform('damped')).toBe(0)
  })

  it('hard limits overshoot when disabled and ignores movement toward a missing menu side', async () => {
    const useAnimatedStyle = Reanimated.useAnimatedStyle as jest.Mock
    useAnimatedStyle.mockClear()
    const noOvershoot = reducedMotionWrapper(
      <SwipeCell testID="hard-limit" overshoot={false} rightActions={[{ text: 'Delete' }]}>
        <NativeText>Hard limit</NativeText>
      </SwipeCell>,
    )
    const { rerender: rerenderNoOvershoot } = await render(noOvershoot)
    const hardLimitMotionStyleUpdater = useAnimatedStyle.mock.calls[0]?.[0] as
      (() => unknown) | undefined
    if (!hardLimitMotionStyleUpdater)
      throw new Error('SwipeCell motion style updater was not captured')
    await measureAction('hard-limit', 'right', 100)
    const hardLimitPan = getPan()
    await act(async () => {
      hardLimitPan.handlers.onStart?.(panEvent())
      hardLimitPan.handlers.onUpdate?.(panEvent({ translationX: -300 }))
    })
    expect(currentMotionTranslation(hardLimitMotionStyleUpdater)).toBe(-100)
    await rerenderNoOvershoot(noOvershoot)
    const hardLimitActionStyle = flatten(
      screen.getByTestId('hard-limit-right-action-item-0', { includeHiddenElements: true }).props
        .style,
    )
    expect((hardLimitActionStyle.transform as Array<Record<string, number>>)[0].translateX).toBe(0)
    await act(async () => {
      hardLimitPan.handlers.onEnd?.(panEvent({ translationX: -300 }), true)
    })
    expect(motionTransform('hard-limit')).toBe(-100)

    const onlyRight = reducedMotionWrapper(
      <SwipeCell testID="one-side" rightActions={[{ text: 'Delete' }]}>
        <NativeText>One side</NativeText>
      </SwipeCell>,
    )
    const view = await render(onlyRight)
    await measureAction('one-side', 'right', 100)
    const oneSidePan = getPan()
    await act(async () => {
      oneSidePan.handlers.onStart?.(panEvent())
      oneSidePan.handlers.onUpdate?.(panEvent({ translationX: 40 }))
      oneSidePan.handlers.onEnd?.(panEvent({ translationX: 40 }), true)
    })
    await view.rerender(onlyRight)
    expect(motionTransform('one-side')).toBe(0)
  })

  it('uses an expanded-content overlay to close without activating child presses', async () => {
    const ref = createRef<SwipeCellRef>()
    const onContentPress = jest.fn()
    const onClose = jest.fn()
    await render(
      reducedMotionWrapper(
        <SwipeCell
          ref={ref}
          testID="tap-cell"
          onClose={onClose}
          rightActions={[{ key: 'delete', text: 'Delete' }]}
        >
          <Pressable onPress={onContentPress}>
            <NativeText>Content press</NativeText>
          </Pressable>
        </SwipeCell>,
      ),
    )
    await measureAction('tap-cell', 'right', 80)
    await fireEvent.press(screen.getByText('Content press'))
    expect(onContentPress).toHaveBeenCalledTimes(1)
    await act(async () => ref.current?.open('right'))
    const closeOverlay = screen.getByTestId('tap-cell-close-overlay')
    await fireEvent.press(closeOverlay)
    expect(motionTransform('tap-cell')).toBe(0)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onContentPress).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('tap-cell-close-overlay')).toBeNull()
  })

  it('cancels reversed animations and ignores stale completion callbacks', async () => {
    const originalTiming = withTiming.getMockImplementation()
    const callbacks: Array<(finished: boolean) => void> = []
    withTiming.mockImplementation(
      (target: number, _config: unknown, callback?: (finished: boolean) => void) => {
        if (callback) callbacks.push(callback)
        return target
      },
    )
    try {
      const ref = createRef<SwipeCellRef>()
      const onOpen = jest.fn()
      const onClose = jest.fn()
      await render(
        <TsukiProvider
          theme={{
            motion: { reducedMotion: 'never' },
            components: { SwipeCell: { animationDuration: 300 } },
          }}
        >
          <SwipeCell
            ref={ref}
            testID="reverse"
            onOpen={onOpen}
            onClose={onClose}
            rightActions={[{ text: 'Delete' }]}
          >
            <NativeText>Reverse</NativeText>
          </SwipeCell>
        </TsukiProvider>,
      )
      await measureAction('reverse', 'right', 80)
      await act(async () => {
        ref.current?.open('right')
      })
      await act(async () => {
        ref.current?.close()
      })
      expect(callbacks).toHaveLength(2)
      await act(async () => callbacks[0]?.(true))
      expect(onOpen).not.toHaveBeenCalled()
      await act(async () => callbacks[1]?.(true))
      expect(onClose).not.toHaveBeenCalled()
      expect(motionTransform('reverse')).toBe(0)
    } finally {
      if (originalTiming) withTiming.mockImplementation(originalTiming)
    }
  })

  it('closes other cells in SwipeCellGroup when another cell opens', async () => {
    const firstRef = createRef<SwipeCellRef>()
    const secondRef = createRef<SwipeCellRef>()
    const firstOpen = jest.fn()
    const firstClose = jest.fn()
    const secondOpen = jest.fn()
    await render(
      reducedMotionWrapper(
        <SwipeCellGroup testID="group">
          <SwipeCell
            ref={firstRef}
            testID="first"
            onOpen={firstOpen}
            onClose={firstClose}
            rightActions={[{ key: 'delete', text: 'Delete', color: 'danger' }]}
          >
            <NativeText>First</NativeText>
          </SwipeCell>
          <SwipeCell
            ref={secondRef}
            testID="second"
            onOpen={secondOpen}
            rightActions={[{ key: 'delete', text: 'Delete', color: 'danger' }]}
          >
            <NativeText>Second</NativeText>
          </SwipeCell>
        </SwipeCellGroup>,
      ),
    )
    expect(screen.getByTestId('group')).toBeTruthy()
    await measureAction('first', 'right')
    await measureAction('second', 'right')
    await act(async () => {
      firstRef.current?.open('right')
    })
    expect(firstOpen).toHaveBeenCalledTimes(1)
    expect(motionTransform('first')).toBe(-80)
    await act(async () => {
      secondRef.current?.open('right')
    })
    expect(firstClose).toHaveBeenCalledTimes(1)
    expect(secondOpen).toHaveBeenCalledTimes(1)
    expect(motionTransform('first')).toBe(0)
    expect(motionTransform('second')).toBe(-80)
  })

  it('blocks dragging and open() while disabled and resets an open cell', async () => {
    const ref = createRef<SwipeCellRef>()
    const onOpen = jest.fn()
    const onClose = jest.fn()
    const view = await render(
      reducedMotionWrapper(
        <SwipeCell
          ref={ref}
          testID="cell"
          disabled
          onOpen={onOpen}
          onClose={onClose}
          rightActions={[{ key: 'delete', text: 'Delete', color: 'danger' }]}
        >
          <NativeText>Disabled</NativeText>
        </SwipeCell>,
      ),
    )
    expect(screen.getByTestId('cell').props.accessibilityState).toMatchObject({ disabled: true })
    await measureAction('cell', 'right')
    await act(async () => {
      ref.current?.open('right')
    })
    expect(onOpen).not.toHaveBeenCalled()
    const pan = getPan()
    await act(async () => {
      pan.handlers.onStart?.(panEvent())
      pan.handlers.onUpdate?.(panEvent({ translationX: -60 }))
      pan.handlers.onEnd?.(panEvent({ translationX: -60, velocityX: -600 }), true)
      await Promise.resolve()
    })
    expect(onOpen).not.toHaveBeenCalled()
    expect(motionTransform('cell')).toBe(0)

    await view.rerender(
      reducedMotionWrapper(
        <SwipeCell
          ref={ref}
          testID="cell"
          onOpen={onOpen}
          onClose={onClose}
          rightActions={[{ key: 'delete', text: 'Delete', color: 'danger' }]}
        >
          <NativeText>Enabled</NativeText>
        </SwipeCell>,
      ),
    )
    await act(async () => {
      ref.current?.open('right')
    })
    expect(onOpen).toHaveBeenCalledTimes(1)
    await view.rerender(
      reducedMotionWrapper(
        <SwipeCell
          ref={ref}
          testID="cell"
          disabled
          onOpen={onOpen}
          onClose={onClose}
          rightActions={[{ key: 'delete', text: 'Delete', color: 'danger' }]}
        >
          <NativeText>Disabled again</NativeText>
        </SwipeCell>,
      ),
    )
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(motionTransform('cell')).toBe(0)
  })

  it('applies theme tokens, font scaling, slot classNames/styles, and serialization', async () => {
    let resolved: ResolvedTheme | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    const view = await render(
      <TsukiProvider
        scheme="dark"
        theme={{ typography: { fontScale: 1.5, fontFamily: 'Example Sans' } }}
      >
        <ConfigProvider
          theme={{
            components: {
              SwipeCell: {
                actionMinWidth: 90,
                actionPaddingHorizontal: 20,
                animationDuration: 160,
              },
            },
          }}
        >
          <Probe />
          <SwipeCell
            testID="cell"
            className="rounded-xl"
            classNames={{
              root: 'root-slot',
              content: 'content-slot',
              actions: 'actions-slot',
              action: 'action-slot',
              actionLabel: 'label-slot',
            }}
            styles={{
              root: { opacity: 0.95 },
              content: { paddingLeft: 4 },
              actions: { opacity: 0.9 },
              actionLabel: { letterSpacing: 1 },
            }}
            rightActions={[{ key: 'delete', text: 'Delete', color: 'danger' }]}
          >
            <NativeText>Content</NativeText>
          </SwipeCell>
        </ConfigProvider>
      </TsukiProvider>,
    )
    const root = screen.getByTestId('cell')
    expect(root.props.className).toContain('rounded-xl')
    expect(root.props.className).toContain('root-slot')
    expect(flatten(root.props.style)).toMatchObject({ opacity: 0.95 })
    expect(screen.getByTestId('cell-motion').props.className).toContain('content-slot')
    expect(flatten(screen.getByTestId('cell-motion').props.style)).toMatchObject({
      paddingLeft: 4,
    })
    const label = screen.getByText('Delete', { includeHiddenElements: true })
    expect(label.props.className).toContain('label-slot')
    expect(flatten(label.props.style)).toMatchObject({
      color: '#ffffff',
      fontFamily: 'Example Sans',
      fontSize: 22.5,
      lineHeight: 33,
      letterSpacing: 1,
    })
    const actionButton = screen.getByRole('button', { includeHiddenElements: true })
    expect(actionButton.props.className).toContain('action-slot')
    const outputTree = collectNativeTreeNodes(view.toJSON())
    expect(outputTree.some((node) => node.props?.className === 'actions-slot')).toBe(true)
    expect(
      outputTree.some(
        (node) =>
          typeof node.props?.className === 'string' && node.props.className.includes('action-slot'),
      ),
    ).toBe(true)
    const variables = serializeTheme(resolved!)
    expect(variables).toMatchObject({
      '--tsuki-swipecell-action-min-width': '90px',
      '--tsuki-swipecell-action-padding-horizontal': '20px',
      '--tsuki-swipecell-action-font-size': '22.5px',
      '--tsuki-swipecell-action-line-height': '33px',
      '--tsuki-swipecell-animation-duration': '160ms',
    })
  })
})
