import { useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { act, cleanup, render, screen } from '@testing-library/react-native'
import { Gesture, State } from 'react-native-gesture-handler'
import * as Reanimated from 'react-native-reanimated'
import { Text } from 'react-native'
import * as Worklets from 'react-native-worklets'
import type { PopupSwipeDirection } from '..'
import { Popup, PopupSwiper, TsukiProvider } from '..'
import { useOverlayRuntime } from '../overlay/use-overlay-runtime'
import {
  resolveAllowedSwipeDirections,
  resolveDistanceThreshold,
  resolveSwipeAxis,
  resolveSwipeDragRatio,
  resolveSwipeExitTarget,
  resolveSwipeOffset,
  shouldCommitSwipeClose,
} from '../popup/swipe'
import type { PanGestureInstance } from '../gesture/types'
import type { OverlayRegistry } from '../overlay/types'

jest.mock('../overlay/transition', () => {
  const React = jest.requireActual('react')
  return {
    OverlayEntryTransition: ({ entry }: { entry: { content: ReactNode; mask?: ReactNode } }) =>
      React.createElement(React.Fragment, null, entry.mask, entry.content),
  }
})

jest.mock('react-native-gesture-handler', () => {
  const React = jest.requireActual('react')
  const ReactNative = jest.requireActual('react-native')
  const actual = jest.requireActual('react-native-gesture-handler')
  return {
    ...actual,
    GestureDetector: ({
      gesture,
      children,
    }: {
      gesture: PanGestureInstance
      children: ReactNode
    }) =>
      React.createElement(
        ReactNative.View,
        {
          gesture,
          testID: gesture.handlers?.onUpdate
            ? 'popup-swiper-pan-detector'
            : 'popup-swiper-native-detector',
        },
        children,
      ),
  }
})

let capturedPan: PanGestureInstance | undefined

function gestureEvent(
  values: Partial<{
    translationX: number
    translationY: number
    velocityX: number
    velocityY: number
  }> = {},
) {
  return {
    state: State.ACTIVE,
    translationX: 0,
    translationY: 0,
    velocityX: 0,
    velocityY: 0,
    ...values,
  } as Parameters<NonNullable<PanGestureInstance['handlers']['onStart']>>[0]
}

function getPanGesture(): PanGestureInstance {
  if (!capturedPan) throw new Error('PopupSwiper did not create a Pan gesture.')
  return capturedPan
}

async function swipe({
  translationX = 0,
  translationY = 0,
  velocityX = 0,
  velocityY = 0,
}: {
  translationX?: number
  translationY?: number
  velocityX?: number
  velocityY?: number
}) {
  const pan = getPanGesture()
  const start = gestureEvent()
  const end = gestureEvent({ translationX, translationY, velocityX, velocityY })
  await act(async () => {
    pan.handlers.onStart?.(start)
    pan.handlers.onUpdate?.(end)
    pan.handlers.onEnd?.(end, true)
    pan.handlers.onFinalize?.(end, true)
    await Promise.resolve()
    await Promise.resolve()
  })
}

interface RegistryStore {
  registry?: OverlayRegistry
}

function renderPopupSwiper(children: ReactNode, store: RegistryStore = {}) {
  return render(
    <TsukiProvider scheme="light">
      <RegistryCapture store={store} />
      {children}
    </TsukiProvider>,
  )
}

function RegistryCapture({ store }: { store: RegistryStore }) {
  const { registry } = useOverlayRuntime()
  store.registry = registry
  return null
}

function requireRegistry(store: RegistryStore): OverlayRegistry {
  if (!store.registry) throw new Error('The PopupSwiper Overlay Registry was not captured.')
  return store.registry
}

function layoutPanel(testID: string, width: number, height: number) {
  screen.getByTestId(`${testID}-container`).props.onLayout?.({
    nativeEvent: { layout: { x: 0, y: 0, width, height } },
  })
}

interface RenderedNode {
  props?: Record<string, unknown>
  children?: unknown
}

function findRenderedNode(value: unknown, testID: string): RenderedNode | undefined {
  if (Array.isArray(value)) {
    for (const child of value) {
      const view = findRenderedNode(child, testID)
      if (view) return view
    }
    return undefined
  }
  if (!value || typeof value !== 'object') return undefined
  const node = value as RenderedNode
  if (node.props?.testID === testID) return node
  return findRenderedNode(node.children, testID)
}

function getRenderedNode(tree: { toJSON(): unknown }, testID: string): RenderedNode {
  const view = findRenderedNode(tree.toJSON(), testID)
  if (!view) throw new Error(`Could not find rendered node ${testID}.`)
  return view
}

function getNodeProps(view: { toJSON(): unknown }, testID: string): Record<string, unknown> {
  return getRenderedNode(view, testID).props ?? {}
}

function getDirectChildIndex(
  view: { toJSON(): unknown },
  parentTestID: string,
  childTestID: string,
) {
  const children = getRenderedNode(view, parentTestID).children
  if (!Array.isArray(children)) return -1
  return children.findIndex((child) => Boolean(findRenderedNode(child, childTestID)))
}

beforeEach(() => {
  capturedPan = undefined
  const createPan = Gesture.Pan.bind(Gesture)
  jest.spyOn(Gesture, 'Pan').mockImplementation(() => {
    const gesture = createPan()
    capturedPan = gesture as PanGestureInstance
    return gesture
  })
  const spring = Reanimated.withSpring as jest.Mock
  spring.mockClear()
  spring.mockImplementation(
    (target: number, _config: unknown, callback?: (finished: boolean) => void) => {
      callback?.(true)
      return target
    },
  )
  jest
    .spyOn(Worklets, 'scheduleOnUI')
    .mockImplementation(((worklet: () => void) => worklet()) as typeof Worklets.scheduleOnUI)
  jest
    .spyOn(Reanimated, 'useAnimatedScrollHandler')
    .mockImplementation(
      ((handler: (event: { contentOffset: { y: number } }) => void) =>
        handler) as unknown as typeof Reanimated.useAnimatedScrollHandler,
    )
})

afterEach(() => {
  cleanup()
  jest.restoreAllMocks()
})

describe('PopupSwiper swipe math', () => {
  it('resolves default, unique, and disabled directions and their axes', () => {
    expect(resolveAllowedSwipeDirections('bottom')).toEqual(['bottom'])
    expect(resolveAllowedSwipeDirections('top')).toEqual(['top'])
    expect(resolveAllowedSwipeDirections('left')).toEqual(['left'])
    expect(resolveAllowedSwipeDirections('right')).toEqual(['right'])
    expect(resolveAllowedSwipeDirections('center')).toEqual(['bottom'])
    expect(resolveAllowedSwipeDirections('center', ['right', 'bottom', 'right'])).toEqual([
      'right',
      'bottom',
    ])
    expect(resolveAllowedSwipeDirections('bottom', [])).toEqual([])
    expect(resolveAllowedSwipeDirections('bottom', 'left')).toEqual(['left'])
    expect(resolveSwipeAxis([])).toBe('none')
    expect(resolveSwipeAxis(['top', 'bottom'])).toBe('vertical')
    expect(resolveSwipeAxis(['left', 'right'])).toBe('horizontal')
    expect(resolveSwipeAxis(['bottom', 'right'])).toBe('auto')
  })

  it('follows allowed directions and applies bounded resistance in the opposite direction', () => {
    expect(
      resolveSwipeOffset({
        translationX: 80,
        translationY: 0,
        lockedAxis: 1,
        directions: ['right'],
        resistance: 0.75,
      }),
    ).toEqual({ x: 80, y: 0 })
    expect(
      resolveSwipeOffset({
        translationX: -100,
        translationY: 0,
        lockedAxis: 1,
        directions: ['right'],
        resistance: 0.75,
      }),
    ).toEqual({ x: -24, y: 0 })
    expect(
      resolveSwipeOffset({
        translationX: -100,
        translationY: 0,
        lockedAxis: 1,
        directions: ['right'],
        resistance: 0,
      }),
    ).toEqual({ x: -24, y: 0 })
    expect(
      resolveSwipeOffset({
        translationX: -100,
        translationY: 0,
        lockedAxis: 1,
        directions: ['right'],
        resistance: 0,
        maxOverdrag: 12,
      }),
    ).toEqual({ x: -12, y: 0 })
    expect(
      resolveSwipeOffset({
        translationX: 0,
        translationY: -40,
        lockedAxis: -1,
        directions: ['bottom'],
        resistance: 1,
      }),
    ).toEqual({ x: 0, y: 0 })
    expect(
      resolveSwipeOffset({
        translationX: 12,
        translationY: 12,
        lockedAxis: 0,
        directions: ['bottom'],
        resistance: 0,
      }),
    ).toEqual({ x: 0, y: 0 })
  })

  it('supports ratio and pixel distance thresholds with a same-direction flick guard', () => {
    expect(resolveDistanceThreshold(0.3, 300)).toBe(90)
    expect(resolveDistanceThreshold(120, 300)).toBe(120)
    expect(resolveDistanceThreshold(Number.NaN, 300)).toBe(90)
    const base = {
      offsetX: 0,
      offsetY: 20,
      velocityX: 0,
      velocityY: 800,
      lockedAxis: -1 as const,
      directions: ['bottom'] as PopupSwipeDirection[],
      width: 300,
      height: 300,
      distanceToClose: 0.5,
      speedToClose: 600,
    }
    expect(shouldCommitSwipeClose(base)).toBe('bottom')
    expect(shouldCommitSwipeClose({ ...base, velocityY: -800 })).toBeNull()
    expect(shouldCommitSwipeClose({ ...base, offsetY: 20, velocityY: 0 })).toBeNull()
    expect(shouldCommitSwipeClose({ ...base, offsetY: 160, velocityY: 0 })).toBe('bottom')
    expect(shouldCommitSwipeClose({ ...base, directions: ['top'] })).toBeNull()
  })

  it('resolves full-panel exit targets and clamped mask drag ratios', () => {
    expect(resolveSwipeExitTarget('bottom', 300, 500)).toEqual({ x: 0, y: 500 })
    expect(resolveSwipeExitTarget('top', 300, 500)).toEqual({ x: 0, y: -500 })
    expect(resolveSwipeExitTarget('right', 300, 500)).toEqual({ x: 300, y: 0 })
    expect(resolveSwipeExitTarget('left', 300, 500)).toEqual({ x: -300, y: 0 })
    expect(resolveSwipeDragRatio(60, -40, 300, 200)).toBe(0.2)
    expect(resolveSwipeDragRatio(600, 0, 300, 200)).toBe(1)
    expect(resolveSwipeDragRatio(60, 40, 0, 0)).toBe(0)
  })
})

describe('PopupSwiper component', () => {
  it('exports the compound component alias', () => {
    expect(Popup.Swiper).toBe(PopupSwiper)
  })

  it('closes an uncontrolled popup after a distance swipe and preserves callback order', async () => {
    const store: RegistryStore = {}
    const events: string[] = []
    await renderPopupSwiper(
      <PopupSwiper
        defaultVisible
        onSwipeClose={(direction) => events.push(`swipe:${direction}`)}
        onVisibleChange={(next) => events.push(`visible:${next}`)}
        position="bottom"
        testID="distance-swipe"
      >
        <Text>Swipe content</Text>
      </PopupSwiper>,
      store,
    )
    await act(async () => layoutPanel('distance-swipe', 320, 300))
    await swipe({ translationY: 110 })

    expect(events).toEqual(['swipe:bottom', 'visible:false'])
    expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({
      visible: false,
      phase: 'exiting',
    })
  })

  it('closes on a fast flick below the distance threshold', async () => {
    const onVisibleChange = jest.fn()
    await renderPopupSwiper(
      <PopupSwiper
        defaultVisible
        onVisibleChange={onVisibleChange}
        position="bottom"
        testID="flick-swipe"
      />,
    )
    await act(async () => layoutPanel('flick-swipe', 320, 300))
    await swipe({ translationY: 20, velocityY: 700 })
    expect(onVisibleChange).toHaveBeenCalledWith(false)
  })

  it('springs back below both thresholds without requesting close', async () => {
    const onSwipeClose = jest.fn()
    const onVisibleChange = jest.fn()
    const store: RegistryStore = {}
    await renderPopupSwiper(
      <PopupSwiper
        defaultVisible
        onSwipeClose={onSwipeClose}
        onVisibleChange={onVisibleChange}
        position="bottom"
        testID="spring-back"
      />,
      store,
    )
    await act(async () => layoutPanel('spring-back', 320, 300))
    await swipe({ translationY: 30, velocityY: 100 })

    expect(onSwipeClose).not.toHaveBeenCalled()
    expect(onVisibleChange).not.toHaveBeenCalled()
    expect(requireRegistry(store).getSnapshot()[0].visible).toBe(true)
    expect((Reanimated.withSpring as jest.Mock).mock.calls.some(([target]) => target === 0)).toBe(
      true,
    )
  })

  it('recovers when a controlled owner declines the swipe close', async () => {
    const onSwipeClose = jest.fn()
    const onVisibleChange = jest.fn()
    const store: RegistryStore = {}
    await renderPopupSwiper(
      <PopupSwiper
        visible
        onSwipeClose={onSwipeClose}
        onVisibleChange={onVisibleChange}
        position="bottom"
        testID="controlled-swipe"
      >
        <Text>Still mounted</Text>
      </PopupSwiper>,
      store,
    )
    await act(async () => layoutPanel('controlled-swipe', 320, 300))
    await swipe({ translationY: 110 })

    expect(onSwipeClose).toHaveBeenCalledWith('bottom')
    expect(onVisibleChange).toHaveBeenCalledWith(false)
    expect(requireRegistry(store).getSnapshot()[0].visible).toBe(true)
    expect(requireRegistry(store).getSnapshot()[0].phase).not.toBe('exiting')
    expect(screen.getByText('Still mounted')).toBeTruthy()
    await act(async () => new Promise((resolve) => setTimeout(resolve, 60)))
    expect((Reanimated.withSpring as jest.Mock).mock.calls.some(([target]) => target === 0)).toBe(
      true,
    )
  })

  it('does not spring back when a controlled owner accepts the swipe close', async () => {
    function ControlledPopup() {
      const [visible, setVisible] = useState(true)
      return (
        <PopupSwiper
          onVisibleChange={setVisible}
          position="bottom"
          testID="accepted-controlled-swipe"
          visible={visible}
        />
      )
    }

    await renderPopupSwiper(<ControlledPopup />)
    await act(async () => layoutPanel('accepted-controlled-swipe', 320, 300))
    await swipe({ translationY: 110 })
    await act(async () => new Promise((resolve) => setTimeout(resolve, 60)))

    expect((Reanimated.withSpring as jest.Mock).mock.calls.some(([target]) => target === 0)).toBe(
      false,
    )
  })

  it('does not close when disabled or when no directions are allowed', async () => {
    for (const props of [
      { swipeEnabled: false },
      { allowSwipeDirections: [] as PopupSwipeDirection[] },
    ]) {
      const onVisibleChange = jest.fn()
      const store: RegistryStore = {}
      const view = await renderPopupSwiper(
        <PopupSwiper
          defaultVisible
          onVisibleChange={onVisibleChange}
          position="bottom"
          testID="disabled-swipe"
          {...props}
        />,
        store,
      )
      await act(async () => layoutPanel('disabled-swipe', 320, 300))
      await swipe({ translationY: 110 })
      expect(onVisibleChange).not.toHaveBeenCalled()
      expect(requireRegistry(store).getSnapshot()[0].visible).toBe(true)
      await view.unmount()
      capturedPan = undefined
    }
  })

  it('supports a horizontal direction alongside the center popup default', async () => {
    const onSwipeClose = jest.fn()
    const store: RegistryStore = {}
    await renderPopupSwiper(
      <PopupSwiper
        allowSwipeDirections={['bottom', 'right']}
        defaultVisible
        onSwipeClose={onSwipeClose}
        position="center"
        testID="multi-direction"
      />,
      store,
    )
    await act(async () => layoutPanel('multi-direction', 300, 320))
    await swipe({ translationX: 110 })
    expect(onSwipeClose).toHaveBeenCalledWith('right')
  })

  it('commits swipes in each permitted edge and center direction', async () => {
    const cases = [
      { position: 'top', direction: 'top', translationY: -110 },
      { position: 'left', direction: 'left', translationX: -110 },
      { position: 'right', direction: 'right', translationX: 110 },
      { position: 'center', direction: 'top', translationY: -110 },
      { position: 'center', direction: 'bottom', translationY: 110 },
      { position: 'center', direction: 'left', translationX: -110 },
      { position: 'center', direction: 'right', translationX: 110 },
    ] as {
      position: 'top' | 'left' | 'right' | 'center'
      direction: PopupSwipeDirection
      translationX?: number
      translationY?: number
    }[]

    for (const { position, direction, translationX = 0, translationY = 0 } of cases) {
      const onSwipeClose = jest.fn()
      const view = await renderPopupSwiper(
        <PopupSwiper
          allowSwipeDirections={
            position === 'center' ? ['top', 'bottom', 'left', 'right'] : [direction]
          }
          defaultVisible
          onSwipeClose={onSwipeClose}
          position={position}
          testID={`direction-${direction}-${position}`}
        />,
      )
      await act(async () => layoutPanel(`direction-${direction}-${position}`, 320, 300))
      await swipe({ translationX, translationY })
      expect(onSwipeClose).toHaveBeenCalledWith(direction)
      await view.unmount()
      capturedPan = undefined
    }
  })

  it('renders a styled accessible-hidden handle and scopes the Pan gesture to it', async () => {
    const view = await renderPopupSwiper(
      <PopupSwiper
        defaultVisible
        dragArea="handle"
        position="bottom"
        showHandle
        classNames={{ handle: 'custom-handle' }}
        styles={{ handle: { height: 7 } }}
        testID="handle-swipe"
      />,
    )
    const handle = getNodeProps(view, 'handle-swipe-handle')
    expect(handle.className).toBe('custom-handle')
    expect(handle.accessible).toBe(false)
    expect(handle.accessibilityElementsHidden).toBe(true)
    expect(handle.importantForAccessibility).toBe('no-hide-descendants')
    expect(handle.style).toEqual(expect.arrayContaining([expect.objectContaining({ height: 7 })]))

    const detector = screen.getByTestId('popup-swiper-pan-detector')
    expect(detector.props.gesture).toBe(getPanGesture())
    expect(detector.props.children.props.testID).toBe('handle-swipe-handle-area')
  })

  it('keeps an invisible handle touch target when dragArea is handle', async () => {
    const view = await renderPopupSwiper(
      <PopupSwiper defaultVisible dragArea="handle" position="bottom" testID="hidden-handle" />,
    )
    expect(() => getNodeProps(view, 'hidden-handle-handle')).toThrow()
    expect(getNodeProps(view, 'hidden-handle-handle-area').pointerEvents).toBe('box-only')
    const detector = screen.getByTestId('popup-swiper-pan-detector')
    expect(detector.props.gesture).toBe(getPanGesture())
    expect(detector.props.children.props.testID).toBe('hidden-handle-handle-area')
  })

  it('keeps the handle in the panel flow and below the close button', async () => {
    const positions = [
      { position: 'bottom', handleBeforeBody: true },
      { position: 'center', handleBeforeBody: true },
      { position: 'top', handleBeforeBody: false },
    ] as const

    for (const { position, handleBeforeBody } of positions) {
      const testID = `${position}-flow-handle`
      const view = await renderPopupSwiper(
        <PopupSwiper closeable defaultVisible position={position} showHandle testID={testID}>
          <Text testID={`${testID}-body`}>Body</Text>
        </PopupSwiper>,
      )
      const handleStyle = getNodeProps(view, `${testID}-handle-area`).style as Record<
        string,
        unknown
      >
      const handleIndex = getDirectChildIndex(view, `${testID}-container`, `${testID}-handle-area`)
      const bodyIndex = getDirectChildIndex(view, `${testID}-container`, `${testID}-body`)

      expect(handleStyle.position).toBeUndefined()
      expect(handleStyle.paddingVertical).toBe(10)
      expect(handleStyle.width).toBe('100%')
      expect(handleIndex).toBeGreaterThanOrEqual(0)
      expect(bodyIndex).toBeGreaterThanOrEqual(0)
      if (handleBeforeBody) {
        expect(handleIndex).toBeLessThan(bodyIndex)
      } else {
        expect(bodyIndex).toBeLessThan(handleIndex)
      }
      expect(getNodeProps(view, `${testID}-close`).className).toContain('z-10')
      await view.unmount()
    }
  })

  it('keeps left and right handles on the inner edge below the close button', async () => {
    for (const { position, innerEdge } of [
      { position: 'left', innerEdge: 'right' },
      { position: 'right', innerEdge: 'left' },
    ] as const) {
      const testID = `${position}-edge-handle`
      const view = await renderPopupSwiper(
        <PopupSwiper closeable defaultVisible position={position} showHandle testID={testID}>
          <Text testID={`${testID}-body`}>Body</Text>
        </PopupSwiper>,
      )
      const handleStyle = getNodeProps(view, `${testID}-handle-area`).style as Record<
        string,
        unknown
      >

      expect(handleStyle.position).toBe('absolute')
      expect(handleStyle[innerEdge]).toBe(0)
      expect(handleStyle.zIndex).toBe(5)
      expect(getNodeProps(view, `${testID}-close`).className).toContain('z-10')
      await view.unmount()
    }
  })

  it('coordinates a scrollable panel swipe with the scroll boundary', async () => {
    const onSwipeClose = jest.fn()
    await renderPopupSwiper(
      <PopupSwiper
        defaultVisible
        onSwipeClose={onSwipeClose}
        position="bottom"
        scrollable
        testID="scroll-swipe"
      >
        <Text>Scrollable body</Text>
      </PopupSwiper>,
    )
    await act(async () => layoutPanel('scroll-swipe', 320, 300))
    const scroll = screen.getByTestId('scroll-swipe-scroll')
    await act(async () => {
      scroll.props.onContentSizeChange?.(320, 600)
      scroll.props.onLayout?.({ nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 200 } } })
      scroll.props.onScroll?.({ contentOffset: { y: 20 } })
    })
    await swipe({ translationY: 120 })
    expect(onSwipeClose).not.toHaveBeenCalled()

    await act(async () => {
      scroll.props.onScroll?.({ contentOffset: { y: 0 } })
    })
    await swipe({ translationY: 120 })
    expect(onSwipeClose).toHaveBeenCalledWith('bottom')
  })

  it('preserves overlay dismissal and modal accessibility isolation', async () => {
    const store: RegistryStore = {}
    const events: string[] = []
    const view = await renderPopupSwiper(
      <PopupSwiper
        defaultVisible
        onPressOverlay={() => events.push('overlay')}
        onVisibleChange={(next) => events.push(`visible:${next}`)}
        testID="overlay-swiper"
      />,
      store,
    )
    const mask = requireRegistry(store).getSnapshot()[0].mask as ReactElement<{
      onPress: () => void
    }>
    await act(async () => mask.props.onPress())
    expect(events).toEqual(['overlay', 'visible:false'])
    expect(requireRegistry(store).getSnapshot()[0].phase).toBe('exiting')
    expect(
      getNodeProps(view, 'tsuki-overlay-page-accessibility-boundary').importantForAccessibility,
    ).toBe('no-hide-descendants')
  })

  it('preserves Android Back dismissal', async () => {
    const store: RegistryStore = {}
    const onVisibleChange = jest.fn()
    await renderPopupSwiper(
      <PopupSwiper defaultVisible onVisibleChange={onVisibleChange} testID="back-swiper" />,
      store,
    )
    await act(async () => expect(requireRegistry(store).dispatchBack()).toBe(true))
    expect(onVisibleChange).toHaveBeenCalledWith(false)
    expect(requireRegistry(store).getSnapshot()[0].phase).toBe('exiting')
  })

  it('resolves exitDirection presets on the JS thread for non-gesture exits', async () => {
    const store: RegistryStore = {}
    const styleUpdates: unknown[] = []
    jest.spyOn(Reanimated, 'useAnimatedStyle').mockImplementation(((updater: () => unknown) => {
      styleUpdates.push(updater())
      return {}
    }) as typeof Reanimated.useAnimatedStyle)

    await renderPopupSwiper(
      <PopupSwiper
        defaultVisible
        exitDirection="right"
        position="bottom"
        testID="exit-direction"
      />,
      store,
    )
    await act(async () => expect(requireRegistry(store).dispatchBack()).toBe(true))

    expect(styleUpdates.length).toBeGreaterThan(1)
  })
})
