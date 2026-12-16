/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { createRef, useState } from 'react'
import type { ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { Dimensions, StyleSheet, Text } from 'react-native'
import { Gesture } from 'react-native-gesture-handler'
import * as Reanimated from 'react-native-reanimated'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { ConfigProvider, FloatingPanel, TsukiProvider, serializeTheme, useTsukiTheme } from '..'
import type { FloatingPanelRef, ResolvedTheme } from '..'
import type { PanGestureInstance } from '../gesture/types'
import {
  clampHeight,
  dampHeight,
  getAdjacentAnchor,
  getNearestAnchor,
  normalizeAnchors,
} from '../floating-panel/anchors'

interface RenderedNode {
  type?: unknown
  props?: Record<string, unknown>
  children?: unknown[]
}

function collectRenderedNodes(root: unknown): RenderedNode[] {
  if (typeof root !== 'object' || root === null) return []
  const node = root as RenderedNode
  return [node, ...(node.children ?? []).flatMap(collectRenderedNodes)]
}

function flatten(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
}

function friendlyWrapper(children: ReactNode) {
  return <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>{children}</TsukiProvider>
}

let panInstances: PanGestureInstance[] = []

function getPan() {
  const pan = panInstances[panInstances.length - 1]
  if (!pan) throw new Error('Pan gesture was not captured')
  return pan
}

function panEvent(values: Partial<{ translationY: number; velocityY: number }> = {}) {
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
const withSpring = Reanimated.withSpring as jest.Mock

beforeEach(() => {
  panInstances = []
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

async function dragPanel(
  translationY: number,
  options: { velocityY?: number; success?: boolean } = {},
) {
  const pan = getPan()
  await act(async () => {
    pan.handlers.onStart?.(panEvent())
    pan.handlers.onUpdate?.(panEvent({ translationY }))
    pan.handlers.onEnd?.(
      panEvent({ translationY, velocityY: options.velocityY ?? 0 }),
      options.success ?? true,
    )
    await Promise.resolve()
    await Promise.resolve()
  })
}

function panelHeight(testID: string) {
  return flatten(screen.getByTestId(testID).props.style).height
}

describe('FloatingPanel anchor helpers', () => {
  it('normalizes anchors, derives window-height defaults, and selects anchors predictably', () => {
    expect(normalizeAnchors([300, 100, 300, Number.NaN, 0, -20], 1000)).toEqual([100, 300])
    expect(normalizeAnchors([], 1000)).toEqual([100, 450, 780])
    expect(normalizeAnchors(undefined, 1000)).toEqual([100, 450, 780])
    expect(normalizeAnchors([Number.POSITIVE_INFINITY, -1], 2000)).toEqual([100, 900, 1560])
    expect(getNearestAnchor([100, 300], 200)).toBe(300)
    expect(getNearestAnchor([100, 300], 150)).toBe(100)
    expect(getNearestAnchor([100, 300, 520], 400)).toBe(300)
    expect(getAdjacentAnchor([100, 300, 520], 300, 1)).toBe(520)
    expect(getAdjacentAnchor([100, 300, 520], 300, -1)).toBe(100)
    expect(clampHeight(500, 100, 300)).toBe(300)
    expect(dampHeight(600, 100, 300)).toBe(360)
    expect(dampHeight(20, 100, 300)).toBe(84)
    expect(dampHeight(220, 100, 300)).toBe(220)
  })
})

describe('FloatingPanel', () => {
  it('renders default anchors, geometry, shadow, safe-area padding, and bar styling', async () => {
    const windowHeight = Dimensions.get('window').height
    const view = await render(
      friendlyWrapper(
        <SafeAreaInsetsContext.Provider value={{ top: 24, bottom: 12, left: 0, right: 0 }}>
          <FloatingPanel testID="panel">
            <Text>panel content</Text>
          </FloatingPanel>
        </SafeAreaInsetsContext.Provider>,
      ),
    )
    expect(screen.getByText('panel content')).toBeOnTheScreen()
    expect(panelHeight('panel')).toBe(normalizeAnchors(undefined, windowHeight)[0])
    const root = screen.getByTestId('panel')
    expect(flatten(root.props.style)).toMatchObject({
      backgroundColor: '#ffffff',
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: '#E5E6EB',
    })
    const container = screen.getByTestId('panel-container')
    expect(flatten(container.props.style)).toMatchObject({
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      elevation: 8,
    })
    expect(flatten(container.props.style).shadowOpacity).toBeGreaterThan(0)

    const utils = collectRenderedNodes(view.toJSON())
    const bar = utils.find((node) => flatten(node.props?.style).width === 36)
    expect(flatten(bar?.props?.style)).toMatchObject({
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: '#E5E6EB',
    })
    expect(flatten(screen.getByTestId('panel-content').props.style)).toMatchObject({
      paddingBottom: 12,
      paddingTop: 0,
    })
    expect(screen.queryByTestId('floating-panel-overlay')).toBeNull()
  })

  it('supports top placement, bottom offsets, and both safe-area flags', async () => {
    const view = await render(
      friendlyWrapper(
        <SafeAreaInsetsContext.Provider value={{ top: 24, bottom: 12, left: 0, right: 0 }}>
          <FloatingPanel
            testID="top"
            placement="top"
            anchors={[100, 300]}
            safeAreaInsetTop
            onLayout={undefined}
          >
            Top content
          </FloatingPanel>
        </SafeAreaInsetsContext.Provider>,
      ),
    )
    const root = screen.getByTestId('top')
    expect(flatten(root.props.style)).toMatchObject({
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
      borderBottomWidth: StyleSheet.hairlineWidth,
    })
    expect(flatten(screen.getByTestId('top-container').props.style).top).toBe(0)
    expect(flatten(screen.getByTestId('top-container').props.style).bottom).toBeUndefined()
    expect(flatten(screen.getByTestId('top-content').props.style)).toMatchObject({
      paddingTop: 24,
      paddingBottom: 0,
    })
    const headerNodes = collectRenderedNodes(view.toJSON()).filter(
      (node) => flatten(node.props?.style).height === 28,
    )
    expect(headerNodes.length).toBeGreaterThan(0)
    await view.unmount()

    const utils = await render(
      friendlyWrapper(
        <SafeAreaInsetsContext.Provider value={{ top: 24, bottom: 12, left: 0, right: 0 }}>
          <FloatingPanel
            testID="offset"
            anchors={[100, 300]}
            bottomOffset={40}
            safeAreaInsetBottom={false}
          >
            Offset content
          </FloatingPanel>
        </SafeAreaInsetsContext.Provider>,
      ),
    )
    expect(flatten(screen.getByTestId('offset-container').props.style).bottom).toBe(40)
    expect(flatten(screen.getByTestId('offset-content').props.style).paddingBottom).toBe(0)
    await utils.unmount()
  })

  it('drags, emits live and final height callbacks, and snaps to the nearest anchor', async () => {
    const onHeightChange = jest.fn()
    const onHeightChangeEnd = jest.fn()
    await render(
      friendlyWrapper(
        <FloatingPanel
          testID="panel"
          anchors={[100, 300, 520]}
          onHeightChange={onHeightChange}
          onHeightChangeEnd={onHeightChangeEnd}
        >
          <Text>drag content</Text>
        </FloatingPanel>,
      ),
    )
    await dragPanel(-120)
    expect(onHeightChange).toHaveBeenNthCalledWith(1, 220)
    expect(onHeightChange).toHaveBeenLastCalledWith(300)
    expect(onHeightChangeEnd).toHaveBeenCalledWith(300)
    expect(panelHeight('panel')).toBe(300)
  })

  it('projects velocity toward the nearest anchor and supports magnetic=false', async () => {
    const onHeightChangeEnd = jest.fn()
    const view = await render(
      friendlyWrapper(
        <FloatingPanel
          testID="velocity"
          anchors={[100, 300, 520]}
          defaultHeight={300}
          onHeightChangeEnd={onHeightChangeEnd}
        >
          <Text>velocity</Text>
        </FloatingPanel>,
      ),
    )
    await dragPanel(-10, { velocityY: -1000 })
    expect(onHeightChangeEnd).toHaveBeenLastCalledWith(520)
    expect(panelHeight('velocity')).toBe(520)
    await view.unmount()

    const freeEnd = jest.fn()
    const utils = await render(
      friendlyWrapper(
        <FloatingPanel
          testID="free"
          anchors={[100, 300]}
          magnetic={false}
          onHeightChangeEnd={freeEnd}
        >
          <Text>free height</Text>
        </FloatingPanel>,
      ),
    )
    await dragPanel(-120)
    expect(freeEnd).toHaveBeenCalledWith(220)
    expect(panelHeight('free')).toBe(220)
    await utils.unmount()
  })

  it('rubber-bands beyond bounds and settles back into the valid range', async () => {
    const onHeightChange = jest.fn()
    const onHeightChangeEnd = jest.fn()
    await render(
      friendlyWrapper(
        <FloatingPanel
          testID="damped"
          anchors={[100, 300]}
          onHeightChange={onHeightChange}
          onHeightChangeEnd={onHeightChangeEnd}
        >
          <Text>damped</Text>
        </FloatingPanel>,
      ),
    )
    await dragPanel(-500)
    expect(onHeightChange).toHaveBeenCalledWith(360)
    expect(onHeightChangeEnd).toHaveBeenCalledWith(300)
    expect(panelHeight('damped')).toBe(300)
  })

  it('supports content dragging, drag disabling, reduced motion, and spring settling', async () => {
    const view = await render(
      friendlyWrapper(
        <FloatingPanel testID="content-pan" anchors={[100, 300]} contentDraggable>
          <Text>content drag</Text>
        </FloatingPanel>,
      ),
    )
    expect(panInstances).toHaveLength(2)
    await dragPanel(-120)
    expect(panelHeight('content-pan')).toBe(300)
    await view.unmount()

    panInstances = []
    const utils = await render(
      friendlyWrapper(
        <FloatingPanel testID="disabled" anchors={[100, 300]} draggable={false}>
          <Text>disabled drag</Text>
        </FloatingPanel>,
      ),
    )
    expect(panInstances).toHaveLength(1)
    const onHeightChangeEnd = jest.fn()
    await utils.rerender(
      friendlyWrapper(
        <FloatingPanel
          testID="disabled"
          anchors={[100, 300]}
          draggable={false}
          onHeightChangeEnd={onHeightChangeEnd}
        >
          <Text>disabled drag</Text>
        </FloatingPanel>,
      ),
    )
    await dragPanel(-120)
    expect(onHeightChangeEnd).not.toHaveBeenCalled()
    expect(panelHeight('disabled')).toBe(100)
    await utils.unmount()

    const originalSpring = withSpring.getMockImplementation()
    withSpring.mockClear()
    withSpring.mockImplementation((target: number) => target)
    try {
      await render(
        <TsukiProvider theme={{ motion: { reducedMotion: 'never' } }}>
          <FloatingPanel testID="spring" anchors={[100, 300]}>
            <Text>spring</Text>
          </FloatingPanel>
        </TsukiProvider>,
      )
      await dragPanel(-120)
      expect(withSpring).toHaveBeenCalledWith(
        300,
        expect.objectContaining({ reduceMotion: 'never' }),
        undefined,
      )
    } finally {
      if (originalSpring) withSpring.mockImplementation(originalSpring)
    }
  })

  it('reconciles controlled heights with and without parent writeback', async () => {
    const change = jest.fn()
    const end = jest.fn()
    const view = await render(
      friendlyWrapper(
        <FloatingPanel
          testID="controlled"
          height={100}
          anchors={[100, 300]}
          onHeightChange={change}
          onHeightChangeEnd={end}
        >
          <Text>controlled</Text>
        </FloatingPanel>,
      ),
    )
    await dragPanel(-120)
    expect(change).toHaveBeenLastCalledWith(300)
    expect(end).toHaveBeenCalledWith(300)
    expect(panelHeight('controlled')).toBe(100)
    await view.rerender(
      friendlyWrapper(
        <FloatingPanel
          testID="controlled"
          height={300}
          anchors={[100, 300]}
          onHeightChange={change}
          onHeightChangeEnd={end}
        >
          <Text>controlled</Text>
        </FloatingPanel>,
      ),
    )
    expect(panelHeight('controlled')).toBe(300)
    await view.unmount()

    function LiveControlled() {
      const [height, setHeight] = useState(100)
      return (
        <FloatingPanel
          testID="live-controlled"
          height={height}
          anchors={[100, 300]}
          onHeightChange={setHeight}
        >
          <Text>utils controlled</Text>
        </FloatingPanel>
      )
    }
    const utils = await render(friendlyWrapper(<LiveControlled />))
    await dragPanel(-120)
    expect(panelHeight('live-controlled')).toBe(300)
    await utils.unmount()
  })

  it('supports imperative setHeight with callbacks, timing, durationScale, and reduced motion', async () => {
    const ref = createRef<FloatingPanelRef>()
    const change = jest.fn()
    const end = jest.fn()
    const utils = await render(
      friendlyWrapper(
        <FloatingPanel
          ref={ref}
          testID="imperative"
          anchors={[100, 300, 520]}
          onHeightChange={change}
          onHeightChangeEnd={end}
        >
          <Text>imperative</Text>
        </FloatingPanel>,
      ),
    )
    await act(async () => {
      ref.current?.setHeight(300, { immediate: true })
    })
    expect(panelHeight('imperative')).toBe(300)
    expect(change).toHaveBeenLastCalledWith(300)
    expect(end).toHaveBeenLastCalledWith(300)
    await act(async () => {
      ref.current?.setHeight(999)
    })
    expect(panelHeight('imperative')).toBe(520)
    await utils.unmount()

    const originalTiming = withTiming.getMockImplementation()
    withTiming.mockClear()
    withTiming.mockImplementation(
      (target: number, _config: unknown, callback?: (finished: boolean) => void) => {
        callback?.(true)
        return target
      },
    )
    try {
      const animatedRef = createRef<FloatingPanelRef>()
      await render(
        <TsukiProvider theme={{ motion: { reducedMotion: 'never', durationScale: 2 } }}>
          <FloatingPanel ref={animatedRef} testID="animated" anchors={[100, 300]}>
            <Text>animated</Text>
          </FloatingPanel>
        </TsukiProvider>,
      )
      await act(async () => {
        animatedRef.current?.setHeight(300)
      })
      expect(withTiming).toHaveBeenCalledWith(
        300,
        expect.objectContaining({
          duration: 480,
          reduceMotion: 'never',
          easing: expect.any(Function),
        }),
      )
      expect(panelHeight('animated')).toBe(300)
    } finally {
      if (originalTiming) withTiming.mockImplementation(originalTiming)
    }
  })

  it('handles visibility, overlays, mask close requests, custom headers, and accessibility actions', async () => {
    const onVisibleChange = jest.fn()
    const view = await render(
      friendlyWrapper(
        <FloatingPanel
          testID="overlay-panel"
          anchors={[100, 300]}
          visible={false}
          overlay
          closeOnPressOverlay
          onVisibleChange={onVisibleChange}
        >
          <Text>hidden content</Text>
        </FloatingPanel>,
      ),
    )
    expect(screen.queryByText('hidden content')).toBeNull()
    await view.rerender(
      friendlyWrapper(
        <FloatingPanel
          testID="overlay-panel"
          anchors={[100, 300]}
          overlay
          closeOnPressOverlay
          onVisibleChange={onVisibleChange}
        >
          <Text>visible content</Text>
        </FloatingPanel>,
      ),
    )
    expect(screen.getByText('visible content')).toBeOnTheScreen()
    await fireEvent.press(screen.getByTestId('overlay-panel-overlay'))
    expect(onVisibleChange).toHaveBeenCalledWith(false)
    await view.unmount()

    const onRequestClose = jest.fn()
    const { unmount: unmountRequestPanel } = await render(
      friendlyWrapper(
        <FloatingPanel
          testID="request-panel"
          anchors={[100, 300]}
          overlay
          closeOnPressOverlay
          onRequestClose={onRequestClose}
          onVisibleChange={onVisibleChange}
        >
          <Text>request content</Text>
        </FloatingPanel>,
      ),
    )
    onVisibleChange.mockClear()
    await fireEvent.press(screen.getByTestId('request-panel-overlay'))
    expect(onRequestClose).toHaveBeenCalledTimes(1)
    expect(onVisibleChange).not.toHaveBeenCalled()
    await unmountRequestPanel()

    const end = jest.fn()
    const { unmount: unmountAccessiblePanel } = await render(
      friendlyWrapper(
        <FloatingPanel testID="accessible" anchors={[100, 300, 520]} onHeightChangeEnd={end}>
          Safe {['content', 2]}
        </FloatingPanel>,
      ),
    )
    expect(screen.getByText('Safe content2')).toBeOnTheScreen()
    expect(screen.getByRole('adjustable').props.accessibilityValue).toEqual({
      min: 100,
      max: 520,
      now: 100,
    })
    const action = async (actionName: string) => {
      await act(async () => {
        screen.getByRole('adjustable').props.onAccessibilityAction({ nativeEvent: { actionName } })
      })
    }
    await action('increment')
    expect(panelHeight('accessible')).toBe(300)
    await action('increment')
    expect(panelHeight('accessible')).toBe(520)
    await action('increment')
    await action('activate')
    expect(end).toHaveBeenCalledTimes(2)
    await action('decrement')
    expect(panelHeight('accessible')).toBe(300)
    await unmountAccessiblePanel()

    const { unmount: unmountCustomPanel } = await render(
      friendlyWrapper(
        <FloatingPanel header={<Text>Custom header</Text>} anchors={[100, 300]}>
          <Text>custom body</Text>
        </FloatingPanel>,
      ),
    )
    expect(screen.getByText('Custom header')).toBeOnTheScreen()
    expect(screen.queryByRole('adjustable')).toBeNull()
    await unmountCustomPanel()
  })

  it('applies tokens, semantic classes, style precedence, and serialization', async () => {
    let resolved: ResolvedTheme | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    await render(
      <TsukiProvider scheme="dark" theme={{ typography: { fontScale: 1.25 } }}>
        <ConfigProvider
          theme={{
            components: {
              FloatingPanel: {
                borderRadius: 20,
                headerHeight: 32,
                barWidth: 40,
                barHeight: 5,
                animationDuration: 300,
              },
            },
          }}
        >
          <Probe />
          <FloatingPanel
            testID="themed"
            anchors={[120, 260]}
            className="mx-2"
            classNames={{ root: 'p-1', bar: 'rounded' }}
            styles={{
              container: { opacity: 0.9 },
              root: { margin: 4 },
              content: { paddingHorizontal: 8 },
            }}
            style={{ margin: 8 }}
          >
            <Text>themed content</Text>
          </FloatingPanel>
        </ConfigProvider>
      </TsukiProvider>,
    )
    const root = screen.getByTestId('themed')
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('p-1')
    expect(flatten(root.props.style)).toMatchObject({
      margin: 8,
      borderTopLeftRadius: 20,
      height: 120,
    })
    expect(flatten(screen.getByTestId('themed-content').props.style).paddingHorizontal).toBe(8)
    const utils = collectRenderedNodes(screen.getByTestId('themed-container').parent)
    const bar = utils.find((node) => flatten(node.props?.style).width === 40)
    expect(flatten(bar?.props?.style)).toMatchObject({
      height: 5,
      borderRadius: 2.5,
    })
    const variables = serializeTheme(resolved!)
    expect(variables).toMatchObject({
      '--tsuki-floatingpanel-border-radius': '20px',
      '--tsuki-floatingpanel-header-height': '32px',
      '--tsuki-floatingpanel-bar-width': '40px',
      '--tsuki-floatingpanel-bar-height': '5px',
      '--tsuki-floatingpanel-animation-duration': '300ms',
    })
  })
})
