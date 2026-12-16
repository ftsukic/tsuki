/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import type { View } from 'react-native'
import { StyleSheet, Text } from 'react-native'
import { Gesture } from 'react-native-gesture-handler'
import * as Reanimated from 'react-native-reanimated'
import { ConfigProvider, Swipe, SwipeItem, TsukiProvider, serializeTheme, useTsukiTheme } from '..'
import type { SwipeRef } from '..'
import type { PanGestureInstance } from '../gesture/types'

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

function slides(count = 3) {
  return Array.from({ length: count }, (_, index) => (
    <SwipeItem key={index} testID={`slide-${index}`}>
      <Text>{`slide-${index}`}</Text>
    </SwipeItem>
  ))
}

let capturedPan: PanGestureInstance | undefined

function getPan() {
  if (!capturedPan) throw new Error('Pan gesture was not captured')
  return capturedPan
}

function gestureEvent(
  values: Partial<{
    translationX: number
    translationY: number
    velocityX: number
    velocityY: number
  }> = {},
) {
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
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('Swipe', () => {
  it('exports static Swipe.Item and renders horizontal carousel geometry with default indicators', async () => {
    expect(Swipe.Item).toBe(SwipeItem)
    const utils = await render(
      <Swipe testID="swipe" width={300} height={140}>
        {slides(3)}
      </Swipe>,
    )
    const root = screen.getByTestId('swipe')
    expect(flatten(root.props.style)).toMatchObject({
      position: 'relative',
      overflow: 'hidden',
      width: 300,
      height: 140,
    })
    const track = screen.getByTestId('swipe-track')
    expect(flatten(track.props.style)).toMatchObject({
      flexDirection: 'row',
      width: 900,
      height: '100%',
    })
    expect(flatten(track.props.style).transform).toEqual([{ translateX: 0 }])
    for (let index = 0; index < 3; index += 1) {
      expect(
        flatten(screen.getByTestId(`slide-${index}`, { includeHiddenElements: true }).props.style),
      ).toMatchObject({
        width: 300,
        height: '100%',
      })
    }

    const indicators = collectRenderedNodes(utils.toJSON()).find((node) => {
      const style = flatten(node.props?.style)
      return (
        style.position === 'absolute' &&
        style.left === 0 &&
        style.right === 0 &&
        style.bottom === 10 &&
        style.flexDirection === 'row' &&
        style.gap === 6
      )
    })
    expect(indicators).toBeTruthy()
    const dots = collectRenderedNodes(indicators).filter((node) => {
      const style = flatten(node.props?.style)
      return style.backgroundColor === '#165DFF' && style.height === 6
    })
    expect(dots).toHaveLength(3)
    expect(flatten(dots[0].props?.style)).toMatchObject({
      width: 16,
      borderRadius: 3,
      opacity: 1,
    })
    expect(flatten(dots[1].props?.style)).toMatchObject({
      width: 6,
      borderRadius: 3,
      opacity: 0.3,
    })
    expect(flatten(dots[2].props?.style)).toMatchObject({ width: 6, opacity: 0.3 })
  })

  it('supports vertical layout, right-side indicators, custom indicators, indicatorColor, and hiding indicators', async () => {
    const utils = await render(
      <Swipe
        testID="vertical"
        vertical
        height={140}
        initialSwipe={1}
        indicatorColor="#FF7D00"
        renderIndicator={({ activeIndex, total }) => (
          <Text testID="counter">{`${activeIndex + 1} / ${total}`}</Text>
        )}
      >
        {slides(3)}
      </Swipe>,
    )
    expect(screen.getByTestId('counter').props.children).toBe('2 / 3')
    expect(flatten(screen.getByTestId('vertical-track').props.style)).toMatchObject({
      flexDirection: 'column',
      width: '100%',
      height: 420,
    })
    expect(flatten(screen.getByTestId('vertical-track').props.style).transform).toEqual([
      { translateY: -140 },
    ])
    expect(
      flatten(screen.getByTestId('slide-0', { includeHiddenElements: true }).props.style),
    ).toMatchObject({
      width: '100%',
      height: 140,
    })

    await utils.rerender(
      <Swipe testID="vertical" vertical height={140} initialSwipe={1} indicatorColor="#FF7D00">
        {slides(3)}
      </Swipe>,
    )
    const indicators = collectRenderedNodes(utils.toJSON()).find((node) => {
      const style = flatten(node.props?.style)
      return (
        style.position === 'absolute' &&
        style.right === 10 &&
        style.top === 0 &&
        style.bottom === 0 &&
        style.flexDirection === 'column'
      )
    })
    expect(indicators).toBeTruthy()
    const dots = collectRenderedNodes(indicators).filter((node) => {
      const style = flatten(node.props?.style)
      return style.backgroundColor === '#FF7D00' && style.height === 6
    })
    expect(flatten(dots[1].props?.style)).toMatchObject({ width: 16, opacity: 1 })
    expect(flatten(dots[0].props?.style)).toMatchObject({ width: 6, opacity: 0.3 })

    await utils.rerender(
      <Swipe testID="vertical" showIndicators={false}>
        {slides(2)}
      </Swipe>,
    )
    expect(screen.getByTestId('vertical-track')).toBeTruthy()
    expect(
      collectRenderedNodes(utils.toJSON()).filter(
        (node) => flatten(node.props?.style).position === 'absolute',
      ),
    ).toHaveLength(0)
  })

  it('applies semantic slots, page geometry precedence, root style precedence, and layout forwarding', async () => {
    const onLayout = jest.fn()
    const utils = await render(
      <Swipe
        testID="swipe"
        onLayout={onLayout}
        width={100}
        className="mx-2"
        classNames={{
          root: 'p-2',
          track: 'gap-1',
          item: 'rounded',
          indicators: 'px-1',
          indicator: 'opacity-50',
          activeIndicator: 'opacity-100',
        }}
        styles={{
          root: { margin: 4 },
          track: { paddingTop: 5 },
          item: { backgroundColor: 'red', padding: 12 },
          indicators: { bottom: 20 },
          indicator: { opacity: 0.5 },
          activeIndicator: { width: 20 },
        }}
        style={{ margin: 8 }}
      >
        <SwipeItem testID="first" style={{ padding: 4, width: 999 }}>
          <Text>first</Text>
        </SwipeItem>
        <SwipeItem testID="second">
          <Text>second</Text>
        </SwipeItem>
      </Swipe>,
    )
    const root = screen.getByTestId('swipe')
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('p-2')
    expect(flatten(root.props.style)).toMatchObject({ margin: 8, width: 100, height: 120 })
    const track = screen.getByTestId('swipe-track')
    expect(track.props.className).toContain('gap-1')
    expect(flatten(track.props.style)).toMatchObject({ paddingTop: 5, width: 200 })
    const first = screen.getByTestId('first')
    expect(first.props.className).toContain('rounded')
    expect(flatten(first.props.style)).toMatchObject({
      backgroundColor: 'red',
      padding: 4,
      width: 100,
    })
    const indicators = collectRenderedNodes(utils.toJSON()).find((node) => {
      const style = flatten(node.props?.style)
      return style.position === 'absolute' && style.bottom === 20
    })
    expect(indicators).toBeTruthy()
    const indicatorNodes = collectRenderedNodes(indicators).filter(
      (node) =>
        flatten(node.props?.style).opacity === 0.5 || flatten(node.props?.style).width === 20,
    )
    expect(indicatorNodes.length).toBeGreaterThanOrEqual(2)
    await fireEvent(root, 'layout', { nativeEvent: { layout: { width: 180, height: 90 } } })
    expect(onLayout).toHaveBeenCalledTimes(1)
  })

  it('normalizes initialSwipe only on first render and supports non-loop clamping and emitChange options', async () => {
    const ref = createRef<SwipeRef>()
    const onChange = jest.fn()
    const renderIndicator = ({ activeIndex, total }: { activeIndex: number; total: number }) => (
      <Text testID="active">{`${activeIndex}/${total}`}</Text>
    )
    const utils = await render(
      <Swipe
        ref={ref}
        width={100}
        loop={false}
        touchable={false}
        initialSwipe={99}
        onChange={onChange}
        renderIndicator={renderIndicator}
      >
        {slides(2)}
      </Swipe>,
    )
    expect(screen.getByTestId('active').props.children).toBe('1/2')
    expect(onChange).not.toHaveBeenCalled()
    await act(async () => ref.current?.next())
    expect(onChange).not.toHaveBeenCalled()
    await act(async () => ref.current?.prev())
    expect(onChange).toHaveBeenCalledWith(0)
    await act(async () => ref.current?.swipeTo(-5, { immediate: true, emitChange: false }))
    expect(onChange).toHaveBeenCalledTimes(1)
    await act(async () => ref.current?.swipeTo(1, { immediate: true, emitChange: false }))
    expect(screen.getByTestId('active').props.children).toBe('1/2')
    expect(onChange).toHaveBeenCalledTimes(1)
    await act(async () => ref.current?.swipeTo(1, { immediate: true }))
    expect(onChange).toHaveBeenCalledTimes(1)
    await utils.rerender(
      <Swipe
        ref={ref}
        width={100}
        loop={false}
        touchable={false}
        initialSwipe={0}
        onChange={onChange}
        renderIndicator={renderIndicator}
      >
        {slides(2)}
      </Swipe>,
    )
    expect(screen.getByTestId('active').props.children).toBe('1/2')
  })

  it('wraps loop navigation with prev, next, and swipeTo, clamps shrinking non-loop children, and preserves active page on resize', async () => {
    const ref = createRef<SwipeRef>()
    const onChange = jest.fn()
    const renderIndicator = ({ activeIndex, total }: { activeIndex: number; total: number }) => (
      <Text testID="active">{`${activeIndex}/${total}`}</Text>
    )
    const view = await render(
      <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
        <Swipe ref={ref} width={100} onChange={onChange} renderIndicator={renderIndicator}>
          {slides(3)}
        </Swipe>
      </TsukiProvider>,
    )
    await act(async () => ref.current?.prev())
    expect(onChange).toHaveBeenLastCalledWith(2)
    expect(screen.getByTestId('active').props.children).toBe('2/3')
    await act(async () => ref.current?.next())
    expect(onChange).toHaveBeenLastCalledWith(0)
    expect(screen.getByTestId('active').props.children).toBe('0/3')
    await act(async () => ref.current?.swipeTo(-1, { immediate: true }))
    expect(onChange).toHaveBeenLastCalledWith(2)
    await view.rerender(
      <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
        <Swipe ref={ref} width={200} onChange={onChange} renderIndicator={renderIndicator}>
          {slides(3)}
        </Swipe>
      </TsukiProvider>,
    )
    expect(screen.getByTestId('active').props.children).toBe('2/3')
    await view.unmount()

    const nonLoopRef = createRef<SwipeRef>()
    const utils = await render(
      <Swipe
        ref={nonLoopRef}
        width={100}
        loop={false}
        initialSwipe={2}
        renderIndicator={renderIndicator}
      >
        {slides(3)}
      </Swipe>,
    )
    expect(screen.getByTestId('active').props.children).toBe('2/3')
    await utils.rerender(
      <Swipe
        ref={nonLoopRef}
        width={100}
        loop={false}
        initialSwipe={2}
        renderIndicator={renderIndicator}
      >
        {slides(2)}
      </Swipe>,
    )
    expect(screen.getByTestId('active').props.children).toBe('1/2')
  })

  it('handles empty and single-item carousels without errors or extra callbacks', async () => {
    const ref = createRef<SwipeRef>()
    const onChange = jest.fn()
    const utils = await render(<Swipe ref={ref} width={100} onChange={onChange} />)
    expect(
      collectRenderedNodes(utils.toJSON()).filter(
        (node) => flatten(node.props?.style).width === 6 && flatten(node.props?.style).height === 6,
      ),
    ).toHaveLength(0)
    await act(async () => ref.current?.next())
    await act(async () => ref.current?.prev())
    await utils.rerender(
      <Swipe ref={ref} width={100} onChange={onChange}>
        {slides(1)}
      </Swipe>,
    )
    await act(async () => ref.current?.next())
    await act(async () => ref.current?.swipeTo(9, { immediate: true }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('renders only the current and adjacent pages when lazyRender is enabled', async () => {
    const lazySlides = slides(5)
    const utils = await render(
      <Swipe testID="swipe" width={100} lazyRender>
        {lazySlides.map((slide, index) => (
          <SwipeItem key={index} testID={`lazy-${index}`}>
            <Text>{`lazy-${index}`}</Text>
          </SwipeItem>
        ))}
      </Swipe>,
    )
    const countTexts = (value: string) =>
      collectRenderedNodes(utils.toJSON()).filter((node) => {
        const children = node.children ?? []
        return node.type === 'Text' && children.join('') === value
      }).length
    expect(countTexts('lazy-0')).toBe(1)
    expect(countTexts('lazy-1')).toBe(1)
    expect(countTexts('lazy-4')).toBe(1)
    expect(countTexts('lazy-2')).toBe(0)
    expect(countTexts('lazy-3')).toBe(0)
    for (let index = 0; index < 5; index += 1) {
      expect(screen.getByTestId(`lazy-${index}`, { includeHiddenElements: true })).toBeTruthy()
    }

    screen.getByTestId('swipe-track')
    const ref = createRef<SwipeRef>()
    await utils.rerender(
      <Swipe ref={ref} testID="swipe" width={100} lazyRender>
        {lazySlides.map((slide, index) => (
          <SwipeItem key={index} testID={`lazy-${index}`}>
            <Text>{`lazy-${index}`}</Text>
          </SwipeItem>
        ))}
      </Swipe>,
    )
    await act(async () => ref.current?.swipeTo(2, { immediate: true }))
    expect(countTexts('lazy-1')).toBe(1)
    expect(countTexts('lazy-2')).toBe(1)
    expect(countTexts('lazy-3')).toBe(1)
    expect(countTexts('lazy-0')).toBe(0)
    expect(countTexts('lazy-4')).toBe(0)
  })

  it('autoplays and pauses/resumes while dragging', async () => {
    jest.useFakeTimers()
    const onChange = jest.fn()
    const view = await render(
      <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
        <Swipe testID="auto" width={100} height={100} autoplay={1000} onChange={onChange}>
          {slides(3)}
        </Swipe>
      </TsukiProvider>,
    )
    await act(async () => {
      jest.advanceTimersByTime(1000)
    })
    expect(onChange).toHaveBeenLastCalledWith(1)
    await act(async () => {
      jest.advanceTimersByTime(1000)
    })
    expect(onChange).toHaveBeenLastCalledWith(2)
    await view.unmount()

    onChange.mockClear()
    const utils = await render(
      <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
        <Swipe testID="drag-auto" width={100} height={100} autoplay={1000} onChange={onChange}>
          {slides(3)}
        </Swipe>
      </TsukiProvider>,
    )
    const pan = getPan()
    await act(async () => {
      jest.advanceTimersByTime(500)
      pan.handlers.onStart?.(gestureEvent())
      await Promise.resolve()
    })
    await act(async () => {
      jest.advanceTimersByTime(2000)
    })
    expect(onChange).not.toHaveBeenCalled()
    await act(async () => {
      pan.handlers.onEnd?.(gestureEvent(), true)
      await Promise.resolve()
    })
    await act(async () => {
      jest.advanceTimersByTime(1000)
    })
    expect(onChange).toHaveBeenCalledWith(1)
    await utils.unmount()

    const noAuto = jest.fn()
    await render(
      <Swipe width={100} autoplay={Number.NaN} onChange={noAuto}>
        {slides(2)}
      </Swipe>,
    )
    await act(async () => {
      jest.advanceTimersByTime(5000)
    })
    expect(noAuto).not.toHaveBeenCalled()
  })

  it('uses withTiming with duration tokens, durationScale, duration override, and reduced motion fallback', async () => {
    const originalTiming = withTiming.getMockImplementation()
    withTiming.mockClear()
    withTiming.mockImplementation(
      (target: number, _config: unknown, callback?: (finished: boolean) => void) => {
        callback?.(true)
        return target
      },
    )
    try {
      const ref = createRef<SwipeRef>()
      const onChange = jest.fn()
      const view = await render(
        <Swipe ref={ref} testID="swipe" width={100} height={100} onChange={onChange}>
          {slides(3)}
        </Swipe>,
      )
      await act(async () => ref.current?.next())
      expect(withTiming).toHaveBeenCalledWith(
        -100,
        expect.objectContaining({ duration: 300, easing: expect.any(Function) }),
        expect.any(Function),
      )
      expect(onChange).toHaveBeenCalledWith(1)
      expect(flatten(screen.getByTestId('swipe-track').props.style).transform).toEqual([
        { translateX: -100 },
      ])
      await view.unmount()

      withTiming.mockClear()
      const scaledRef = createRef<SwipeRef>()
      const { unmount: unmountScaled } = await render(
        <TsukiProvider theme={{ motion: { durationScale: 2, reducedMotion: 'never' } }}>
          <Swipe ref={scaledRef} width={100} onChange={() => undefined}>
            {slides(2)}
          </Swipe>
        </TsukiProvider>,
      )
      await act(async () => scaledRef.current?.next())
      expect(withTiming).toHaveBeenCalledWith(
        -100,
        expect.objectContaining({ duration: 600 }),
        expect.any(Function),
      )
      await unmountScaled()

      withTiming.mockClear()
      const overrideRef = createRef<SwipeRef>()
      const { unmount: unmountOverride } = await render(
        <ConfigProvider theme={{ components: { Swipe: { duration: 420 } } }}>
          <Swipe ref={overrideRef} width={100} onChange={() => undefined}>
            {slides(2)}
          </Swipe>
        </ConfigProvider>,
      )
      await act(async () => overrideRef.current?.next())
      expect(withTiming).toHaveBeenCalledWith(
        -100,
        expect.objectContaining({ duration: 420 }),
        expect.any(Function),
      )
      await unmountOverride()

      withTiming.mockClear()
      const reducedRef = createRef<SwipeRef>()
      const { unmount: unmountReduced } = await render(
        <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
          <Swipe ref={reducedRef} testID="reduced" width={100} onChange={() => undefined}>
            {slides(2)}
          </Swipe>
        </TsukiProvider>,
      )
      await act(async () => reducedRef.current?.next())
      expect(withTiming).not.toHaveBeenCalled()
      expect(flatten(screen.getByTestId('reduced-track').props.style).transform).toEqual([
        { translateX: -100 },
      ])
      await unmountReduced()

      withTiming.mockClear()
      const zeroRef = createRef<SwipeRef>()
      const { unmount: unmountZeroDuration } = await render(
        <Swipe ref={zeroRef} width={100} duration={0} onChange={() => undefined}>
          {slides(2)}
        </Swipe>,
      )
      await act(async () => zeroRef.current?.next())
      expect(withTiming).not.toHaveBeenCalled()
      await unmountZeroDuration()
    } finally {
      if (originalTiming) withTiming.mockImplementation(originalTiming)
    }
  })

  it('supports horizontal and vertical pan gestures, thresholds, and touchable=false', async () => {
    const onChange = jest.fn()
    const view = await render(
      <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
        <Swipe testID="swipe" width={100} height={100} onChange={onChange}>
          {slides(3)}
        </Swipe>
      </TsukiProvider>,
    )
    const pan = getPan()
    await act(async () => {
      pan.handlers.onStart?.(gestureEvent())
      pan.handlers.onUpdate?.(gestureEvent({ translationX: -20 }))
      pan.handlers.onEnd?.(gestureEvent({ translationX: -60, velocityX: 0 }), true)
      await Promise.resolve()
    })
    expect(onChange).toHaveBeenLastCalledWith(1)

    onChange.mockClear()
    await act(async () => {
      pan.handlers.onStart?.(gestureEvent())
      pan.handlers.onUpdate?.(gestureEvent({ translationX: -15 }))
      pan.handlers.onEnd?.(gestureEvent({ translationX: -15, velocityX: 0 }), true)
      await Promise.resolve()
    })
    expect(onChange).not.toHaveBeenCalled()

    await act(async () => {
      pan.handlers.onStart?.(gestureEvent())
      pan.handlers.onEnd?.(gestureEvent({ velocityX: -500 }), true)
      await Promise.resolve()
    })
    expect(onChange).toHaveBeenLastCalledWith(2)
    await view.unmount()

    const verticalChange = jest.fn()
    const utils = await render(
      <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
        <Swipe vertical width={100} height={100} onChange={verticalChange}>
          {slides(3)}
        </Swipe>
      </TsukiProvider>,
    )
    const verticalPan = getPan()
    await act(async () => {
      verticalPan.handlers.onStart?.(gestureEvent())
      verticalPan.handlers.onUpdate?.(gestureEvent({ translationY: -30 }))
      verticalPan.handlers.onEnd?.(gestureEvent({ translationY: -70 }), true)
      await Promise.resolve()
    })
    expect(verticalChange).toHaveBeenLastCalledWith(1)
    await utils.unmount()

    const disabledChange = jest.fn()
    const { unmount: unmountDisabledSwipe } = await render(
      <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
        <Swipe width={100} height={100} touchable={false} onChange={disabledChange}>
          {slides(2)}
        </Swipe>
      </TsukiProvider>,
    )
    const disabledPan = getPan()
    await act(async () => {
      disabledPan.handlers.onStart?.(gestureEvent())
      disabledPan.handlers.onUpdate?.(gestureEvent({ translationX: -80 }))
      disabledPan.handlers.onEnd?.(gestureEvent({ translationX: -80 }), true)
      await Promise.resolve()
    })
    expect(disabledChange).not.toHaveBeenCalled()
    await unmountDisabledSwipe()
  })

  it('keeps only the active item accessible, preserves explicit props, and forwards SwipeItem refs and safe text', async () => {
    const standaloneRef = createRef<ComponentRef<typeof View>>()
    const view = await render(
      <SwipeItem ref={standaloneRef} testID="standalone">
        {['Safe ', 2]}
      </SwipeItem>,
    )
    expect(screen.getByText('Safe 2')).toBeOnTheScreen()
    expect(standaloneRef.current).not.toBeNull()
    await view.unmount()

    const ref = createRef<SwipeRef>()
    const itemRef = createRef<ComponentRef<typeof View>>()
    const callbackRef = jest.fn()
    const { unmount: unmountCarousel } = await render(
      <Swipe ref={ref} width={100}>
        <SwipeItem ref={itemRef} testID="first-page">
          <Text>visible first</Text>
        </SwipeItem>
        <SwipeItem
          ref={callbackRef}
          testID="second-page"
          accessibilityElementsHidden={false}
          importantForAccessibility="yes"
          accessibilityLabel="second page"
        >
          <Text>visible second</Text>
        </SwipeItem>
        <SwipeItem testID="third-page" accessibilityElementsHidden>
          <Text>explicitly hidden</Text>
        </SwipeItem>
      </Swipe>,
    )
    expect(screen.getByText('visible first')).toBeOnTheScreen()
    expect(screen.queryByText('visible second')).toBeNull()
    const hidden = screen.getByTestId('second-page', { includeHiddenElements: true })
    expect(hidden.props.accessibilityElementsHidden).toBe(true)
    expect(hidden.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(itemRef.current).not.toBeNull()
    expect(callbackRef).toHaveBeenCalledWith(
      expect.objectContaining({ measure: expect.any(Function) }),
    )
    const node = itemRef.current
    await act(async () => ref.current?.swipeTo(1, { immediate: true }))
    expect(screen.queryByText('visible first')).toBeNull()
    expect(screen.getByText('visible second')).toBeOnTheScreen()
    expect(screen.getByTestId('second-page').props).toMatchObject({
      accessibilityElementsHidden: false,
      importantForAccessibility: 'yes',
      accessibilityLabel: 'second page',
    })
    expect(itemRef.current).toBe(node)
    await act(async () => ref.current?.swipeTo(2, { immediate: true }))
    expect(screen.queryByText('explicitly hidden')).toBeNull()
    await unmountCarousel()
    expect(itemRef.current).toBeNull()
    expect(callbackRef).toHaveBeenLastCalledWith(null)

    const { unmount: unmountScalarCarousel } = await render(
      <Swipe width={100}>
        <SwipeItem testID="scalar-slide">Scalar slide</SwipeItem>
        <SwipeItem testID="other-slide">Other</SwipeItem>
      </Swipe>,
    )
    expect(screen.getByText('Scalar slide')).toBeOnTheScreen()
    expect(flatten(screen.getByTestId('scalar-slide').props.style)).toMatchObject({
      width: 100,
    })
    await unmountScalarCarousel()
  })

  it('resolves Swipe theme tokens, overrides, serialization, and layout measurement', async () => {
    let resolved: ReturnType<typeof useTsukiTheme> | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    const onLayout = jest.fn()
    const utils = await render(
      <TsukiProvider scheme="dark">
        <ConfigProvider
          theme={{
            components: {
              Swipe: {
                duration: 400,
                indicatorSize: 8,
                indicatorActiveWidth: 20,
                indicatorGap: 4,
                indicatorOffset: 14,
              },
            },
          }}
        >
          <Probe />
          <Swipe testID="bar" onLayout={onLayout}>
            {slides(2)}
          </Swipe>
        </ConfigProvider>
      </TsukiProvider>,
    )
    expect(resolved?.components.Swipe).toEqual({
      duration: 400,
      indicatorSize: 8,
      indicatorActiveWidth: 20,
      indicatorGap: 4,
      indicatorOffset: 14,
    })
    expect(serializeTheme(resolved!)).toMatchObject({
      '--tsuki-swipe-duration': '400ms',
      '--tsuki-swipe-indicator-size': '8px',
      '--tsuki-swipe-indicator-active-width': '20px',
      '--tsuki-swipe-indicator-gap': '4px',
      '--tsuki-swipe-indicator-offset': '14px',
    })
    const root = screen.getByTestId('bar')
    expect(flatten(root.props.style)).toMatchObject({ height: 120 })
    await fireEvent(root, 'layout', { nativeEvent: { layout: { width: 200, height: 90 } } })
    expect(onLayout).toHaveBeenCalledTimes(1)
    expect(flatten(screen.getByTestId('bar').props.style).height).toBe(90)

    const indicators = collectRenderedNodes(utils.toJSON()).find((node) => {
      const style = flatten(node.props?.style)
      return style.position === 'absolute' && style.bottom === 14
    })
    expect(indicators).toBeTruthy()
    const dots = collectRenderedNodes(indicators).filter((node) => {
      const style = flatten(node.props?.style)
      return style.backgroundColor === '#3C7EFF' && style.height === 8
    })
    expect(flatten(dots[0].props?.style)).toMatchObject({ width: 20, opacity: 1 })
    expect(flatten(dots[1].props?.style)).toMatchObject({ width: 8, opacity: 0.3 })
    expect(flatten(screen.getByTestId('bar-track').props.style).width).toBe(400)
  })
})
