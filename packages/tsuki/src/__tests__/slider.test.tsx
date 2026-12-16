/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import type { View } from 'react-native'
import { StyleSheet, Text } from 'react-native'
import { Gesture } from 'react-native-gesture-handler'
import * as Reanimated from 'react-native-reanimated'
import { ConfigProvider, Slider, TsukiProvider, serializeTheme, useTsukiTheme } from '..'
import type { ResolvedTheme } from '..'
import type { PanGestureInstance } from '../gesture/types'
import {
  getPreviousSliderStep,
  normalizeSliderBounds,
  normalizeSliderValue,
  sliderValueAtPosition,
} from '../slider/value'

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

let capturedPan: PanGestureInstance | undefined

function getPan() {
  if (!capturedPan) throw new Error('Pan gesture was not captured')
  return capturedPan
}

function panEvent(x: number) {
  return { state: 4, x, y: 0 } as Parameters<
    NonNullable<PanGestureInstance['handlers']['onStart']>
  >[0]
}

const withTiming = Reanimated.withTiming as jest.Mock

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

async function measureSlider(testID = 'slider', width = 300, x = 0) {
  await act(async () => {
    screen
      .getByTestId(`${testID}-body`)
      .props.onLayout({ nativeEvent: { layout: { width, height: 36, x } } })
  })
}

async function dragTo(x: number, options: { canceled?: boolean; startX?: number } = {}) {
  const pan = getPan()
  await act(async () => {
    pan.handlers.onStart?.(panEvent(options.startX ?? 0))
    pan.handlers.onUpdate?.(panEvent(x))
    if (options.canceled) {
      pan.handlers.onFinalize?.(panEvent(x), false)
    } else {
      pan.handlers.onEnd?.(panEvent(x), true)
      pan.handlers.onFinalize?.(panEvent(x), true)
    }
    await Promise.resolve()
    await Promise.resolve()
  })
}

describe('Slider value helpers', () => {
  it('normalizes bounds, decimal steps, invalid values, and endpoints', () => {
    expect(normalizeSliderBounds(Number.NaN, -10, 0)).toEqual({ min: 0, max: 0, step: 1 })
    expect(normalizeSliderBounds(10, 5, -2)).toEqual({ min: 10, max: 10, step: 1 })
    expect(normalizeSliderBounds(Number.NaN, Number.NaN, 2)).toEqual({
      min: 0,
      max: 100,
      step: 2,
    })
    expect(normalizeSliderValue(0.31, 0.1, 1, 0.1)).toBe(0.3)
    expect(normalizeSliderValue(100, 0, 1, 0.3)).toBe(1)
    expect(normalizeSliderValue(Number.NaN, 12, 24, 2)).toBe(12)
    expect(getPreviousSliderStep(1, 0, 0.3)).toBeCloseTo(0.9)
    expect(sliderValueAtPosition(150, 300, 0, 0, 100, 1, false)).toBe(50)
    expect(sliderValueAtPosition(75, 300, 0, 0, 100, 1, true)).toBe(75)
    expect(sliderValueAtPosition(10, 0, 0, 12, 24, 2, false)).toBe(12)
  })
})

describe('Slider', () => {
  it('renders adjustable accessibility, default rail/track/thumb geometry, and ref forwarding', async () => {
    const ref = createRef<ComponentRef<typeof View>>()
    const view = await render(<Slider ref={ref} testID="slider" defaultValue={50} />)
    const root = screen.getByTestId('slider')
    expect(ref.current).not.toBeNull()
    expect(root.props.accessibilityRole).toBe('adjustable')
    expect(root.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 50 })
    expect(root.props.accessibilityState).toEqual({ disabled: false })
    expect(root.props.accessibilityActions).toEqual([{ name: 'increment' }, { name: 'decrement' }])
    expect(flatten(root.props.style)).toMatchObject({
      paddingHorizontal: 11,
      opacity: 1,
    })

    const utils = collectRenderedNodes(view.toJSON())
    const rail = utils.find((node) => flatten(node.props?.style).backgroundColor === '#E5E6EB')
    expect(flatten(rail?.props?.style)).toMatchObject({
      height: 4,
      borderRadius: 2,
    })
    const track = utils.find((node) => flatten(node.props?.style).backgroundColor === '#165DFF')
    expect(flatten(track?.props?.style)).toMatchObject({
      height: 4,
      width: '50%',
      left: 0,
    })
    const thumb = utils.find(
      (node) =>
        flatten(node.props?.style).borderRadius === 11 &&
        flatten(node.props?.style).backgroundColor === '#ffffff',
    )
    expect(thumb).toBeTruthy()
  })

  it('supports uncontrolled drag, tap, snapping, callbacks, and cancellation', async () => {
    const change = jest.fn()
    const complete = jest.fn()
    const view = await render(
      <Slider
        testID="slider"
        min={0}
        max={6}
        defaultValue={1}
        onChange={change}
        onChangeComplete={complete}
      />,
    )
    await measureSlider()
    await dragTo(150)
    await waitFor(() => expect(screen.getByRole('adjustable').props.accessibilityValue.now).toBe(3))
    expect(change).toHaveBeenLastCalledWith(3)
    expect(complete).toHaveBeenCalledTimes(1)
    expect(complete).toHaveBeenCalledWith(3)

    complete.mockClear()
    await dragTo(150)
    expect(complete).not.toHaveBeenCalled()

    await dragTo(220, { canceled: true })
    expect(complete).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.getByRole('adjustable').props.accessibilityValue.now).toBe(4))
    await view.unmount()
  })

  it('keeps controlled ownership and reconciles parent writeback', async () => {
    const change = jest.fn()
    const view = await render(<Slider testID="slider" value={20} onChange={change} />)
    await measureSlider()
    await dragTo(240)
    expect(change).toHaveBeenLastCalledWith(80)
    await waitFor(() =>
      expect(screen.getByRole('adjustable').props.accessibilityValue.now).toBe(20),
    )
    await view.rerender(<Slider testID="slider" value={80} onChange={change} />)
    await waitFor(() =>
      expect(screen.getByRole('adjustable').props.accessibilityValue.now).toBe(80),
    )
  })

  it('maps reverse direction, steps, offsets, and clamps positions', async () => {
    const view = await render(
      <Slider testID="slider" reverse min={12} max={24} step={2} included={false} />,
    )
    await measureSlider('slider', 300, 12)
    await dragTo(74)
    await waitFor(() =>
      expect(screen.getByRole('adjustable').props.accessibilityValue.now).toBe(22),
    )
    await view.unmount()

    const utils = await render(<Slider testID="clamped" defaultValue={0} />)
    await measureSlider('clamped')
    await dragTo(900)
    await waitFor(() =>
      expect(screen.getByRole('adjustable').props.accessibilityValue.now).toBe(100),
    )
    await dragTo(-100)
    await waitFor(() => expect(screen.getByRole('adjustable').props.accessibilityValue.now).toBe(0))
    await utils.unmount()
  })

  it('supports accessibility adjustments, off-grid decrement, and custom action forwarding', async () => {
    const change = jest.fn()
    const complete = jest.fn()
    const custom = jest.fn()
    await render(
      <Slider
        testID="slider"
        min={12}
        max={24}
        step={2}
        defaultValue={14}
        onChange={change}
        onChangeComplete={complete}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={custom}
      />,
    )
    await fireEvent(screen.getByRole('adjustable'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    })
    await waitFor(() =>
      expect(screen.getByRole('adjustable').props.accessibilityValue.now).toBe(16),
    )
    expect(change).toHaveBeenLastCalledWith(16)
    expect(complete).toHaveBeenLastCalledWith(16)

    await fireEvent(screen.getByRole('adjustable'), 'accessibilityAction', {
      nativeEvent: { actionName: 'custom' },
    })
    expect(custom).toHaveBeenCalledTimes(1)

    const view = await render(
      <Slider testID="decimal" min={0} max={1} step={0.3} defaultValue={1} />,
    )
    await fireEvent(screen.getByRole('adjustable'), 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    })
    await waitFor(() =>
      expect(screen.getByRole('adjustable').props.accessibilityValue.now).toBe(0.9),
    )
    await view.unmount()
  })

  it('blocks adjustments for disabled, readOnly, and degenerate ranges', async () => {
    const cases = [
      { props: { disabled: true }, expectDisabled: true },
      { props: { readOnly: true }, expectDisabled: false },
      { props: { min: 10, max: 10 }, expectDisabled: true },
    ]
    for (const { props, expectDisabled } of cases) {
      const change = jest.fn()
      const complete = jest.fn()
      const view = await render(
        <Slider testID="slider" {...props} onChange={change} onChangeComplete={complete} />,
      )
      expect(screen.getByRole('adjustable').props.accessibilityState.disabled).toBe(expectDisabled)
      await fireEvent(screen.getByRole('adjustable'), 'accessibilityAction', {
        nativeEvent: { actionName: 'increment' },
      })
      expect(change).not.toHaveBeenCalled()
      expect(complete).not.toHaveBeenCalled()
      await view.unmount()
    }
  })

  it('renders marks safely, resolves theme tokens, scales fonts, and applies semantic styles', async () => {
    let resolved: ResolvedTheme | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    await render(
      <TsukiProvider
        scheme="dark"
        theme={{ typography: { fontScale: 1.5, fontFamily: 'Example Sans' } }}
      >
        <ConfigProvider
          theme={{
            components: {
              Slider: {
                railHeight: 6,
                thumbSize: 30,
                touchHeight: 40,
                markSize: 12,
              },
            },
          }}
        >
          <Probe />
          <Slider
            testID="slider"
            defaultValue={50}
            className="mx-2"
            classNames={{ root: 'p-2', rail: 'rounded' }}
            styles={{ root: { margin: 4 }, thumb: { borderColor: 'purple' } }}
            style={{ margin: 8 }}
            marks={{ 0: 'Min', 50: ['Mid', 1], 100: <Text>Max</Text>, 200: 'Ignored' }}
            renderThumb={({ value, dragging, disabled, readOnly }) => (
              <Text testID="thumb-label">{`${value}-${dragging}-${disabled}-${readOnly}`}</Text>
            )}
          />
        </ConfigProvider>
      </TsukiProvider>,
    )
    const root = screen.getByTestId('slider')
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('p-2')
    expect(flatten(root.props.style)).toMatchObject({
      paddingHorizontal: 15,
      paddingBottom: 32,
      margin: 8,
    })
    const markLabel = screen.getByText('Min')
    expect(flatten(markLabel.props.style)).toMatchObject({
      fontFamily: 'Example Sans',
      fontSize: 18,
      lineHeight: 24,
      color: '#A9AEB8',
    })
    expect(screen.getByText('Mid1')).toBeOnTheScreen()
    expect(screen.getByText('Max')).toBeOnTheScreen()
    expect(screen.queryByText('Ignored')).toBeNull()
    expect(screen.getByTestId('thumb-label').props.children).toBe('50-false-false-false')

    const variables = serializeTheme(resolved!)
    expect(variables).toMatchObject({
      '--tsuki-slider-rail-height': '6px',
      '--tsuki-slider-thumb-size': '30px',
      '--tsuki-slider-touch-height': '40px',
      '--tsuki-slider-mark-size': '12px',
      '--tsuki-slider-mark-font-size': '18px',
      '--tsuki-slider-mark-line-height': '24px',
    })
  })

  it('animates value jumps with timing, honors durationScale, and falls back under reduced motion', async () => {
    const originalTiming = withTiming.getMockImplementation()
    withTiming.mockClear()
    withTiming.mockImplementation(
      (target: number, _config: unknown, callback?: (finished: boolean) => void) => {
        callback?.(true)
        return target
      },
    )
    try {
      const tree = (
        value: number,
        motion: { reducedMotion?: 'always' | 'never'; durationScale?: number },
      ) => (
        <TsukiProvider theme={{ motion }}>
          <Slider testID="slider" value={value} />
        </TsukiProvider>
      )
      const view = await render(tree(20, { reducedMotion: 'never' }))
      expect(withTiming).not.toHaveBeenCalled()
      await view.rerender(tree(80, { reducedMotion: 'never', durationScale: 2 }))
      expect(withTiming).toHaveBeenCalledWith(
        80,
        expect.objectContaining({
          duration: 320,
          reduceMotion: 'never',
          easing: expect.any(Function),
        }),
        expect.any(Function),
      )

      withTiming.mockClear()
      await view.rerender(tree(30, { reducedMotion: 'always' }))
      expect(withTiming).not.toHaveBeenCalled()
      await waitFor(() =>
        expect(screen.getByRole('adjustable').props.accessibilityValue.now).toBe(30),
      )
      await view.unmount()
    } finally {
      if (originalTiming) withTiming.mockImplementation(originalTiming)
    }
  })

  it('uses color props and theme defaults for track and thumb styling', async () => {
    const view = await render(
      <Slider
        testID="slider"
        defaultValue={25}
        color="#00B42A"
        trackColor="#112233"
        marks={{ 0: null, 100: '' }}
      />,
    )
    const utils = collectRenderedNodes(view.toJSON())
    expect(utils.some((node) => flatten(node.props?.style).backgroundColor === '#00B42A')).toBe(
      true,
    )
    expect(utils.some((node) => flatten(node.props?.style).backgroundColor === '#112233')).toBe(
      true,
    )
    expect(
      utils.some(
        (node) =>
          flatten(node.props?.style).borderRadius === 4 &&
          flatten(node.props?.style).backgroundColor === '#E5E6EB',
      ),
    ).toBe(true)
    expect(screen.queryByText('')).toBeNull()
  })
})
