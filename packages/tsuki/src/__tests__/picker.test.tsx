import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import * as Reanimated from 'react-native-reanimated'
import { Platform, ScrollView as NativeScrollView, StyleSheet } from 'react-native'
import * as Worklets from 'react-native-worklets'
import { Picker } from '..'

async function press(target: Parameters<typeof fireEvent.press>[0]) {
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.press(target)
}

beforeEach(() => {
  jest.spyOn(Worklets, 'scheduleOnRN').mockImplementation(((callback, ...args) => {
    callback(...args)
  }) as typeof Worklets.scheduleOnRN)
  jest.spyOn(Reanimated, 'useAnimatedScrollHandler').mockImplementation(((handlers: {
      onScroll?: (event: { contentOffset: { y: number } }) => void
    }) =>
    (event: { nativeEvent?: { contentOffset?: { y: number } }; contentOffset?: { y: number } }) => {
      const contentOffset = event.nativeEvent?.contentOffset ?? event.contentOffset
      if (contentOffset) handlers.onScroll?.({ contentOffset })
    }) as unknown as typeof Reanimated.useAnimatedScrollHandler)
})

afterEach(() => {
  jest.restoreAllMocks()
  jest.useRealTimers()
})

describe('Picker', () => {
  it('selects enabled options and reports the value and option for each wheel', async () => {
    const onChange = jest.fn()
    const columns = [
      [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Unavailable', value: 'off', disabled: true },
      ],
      [1, 2, 3],
    ] as const
    await render(<Picker columns={columns} defaultValue={['small', 2]} onChange={onChange} />)

    await press(screen.getByTestId('picker-item-0-1'))

    expect(onChange).toHaveBeenCalledWith(['medium', 2], [columns[0][1], { label: 2, value: 2 }])
    await waitFor(() => {
      expect(screen.getByTestId('picker-item-0-1').props.accessibilityState.selected).toBe(true)
    })
    expect(StyleSheet.flatten(screen.getByTestId('picker-scroll-0').props.style)?.flex).toBe(1)
    expect(StyleSheet.flatten(screen.getByTestId('picker-option-0-1').props.style)).toMatchObject({
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    })
    expect(screen.getByTestId('picker-item-0-2').props.accessibilityState.disabled).toBe(true)
  })

  it('keeps a controlled selection until the owner updates value and exposes semantic slots', async () => {
    const onChange = jest.fn()
    const view = await render(
      <Picker
        className="mx-2"
        classNames={{ root: 'rounded-lg', selectedOption: 'bg-blue-100' }}
        columns={[
          [
            { label: 'One', value: 1 },
            { label: 'Two', value: 2 },
          ],
        ]}
        onChange={onChange}
        testID="controlled-picker"
        value={[1]}
      />,
    )

    await press(screen.getByTestId('picker-item-0-1'))
    expect(onChange).toHaveBeenCalledWith([2], [{ label: 'Two', value: 2 }])
    expect(screen.getByTestId('picker-item-0-0').props.accessibilityState.selected).toBe(true)
    expect(screen.getByTestId('controlled-picker').props.className).toContain('rounded-lg')
    expect(screen.getByTestId('controlled-picker').props.className).toContain('mx-2')

    await view.rerender(
      <Picker
        columns={[
          [
            { label: 'One', value: 1 },
            { label: 'Two', value: 2 },
          ],
        ]}
        value={[2]}
      />,
    )
    expect(screen.getByTestId('picker-item-0-1').props.accessibilityState.selected).toBe(true)
  })

  it('enables nested wheel scrolling by default and allows overriding it', async () => {
    const view = await render(<Picker columns={[[1, 2, 3]]} />)
    expect(screen.getByTestId('picker-scroll-0').props.nestedScrollEnabled).toBe(true)

    await view.rerender(
      <Picker columns={[[1, 2, 3]]} scrollViewProps={{ nestedScrollEnabled: false }} />,
    )
    expect(screen.getByTestId('picker-scroll-0').props.nestedScrollEnabled).toBe(false)
  })

  it('selects the snapped wheel row after scrolling ends', async () => {
    const onChange = jest.fn()
    await render(<Picker columns={[[1, 2, 3]]} defaultValue={[1]} onChange={onChange} />)

    await act(async () => {
      screen.getByTestId('picker-scroll-0').props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { y: 44 } },
      })
      await Promise.resolve()
    })

    expect(onChange).toHaveBeenCalledWith([2], [{ label: 2, value: 2 }])
  })

  it('snaps and selects after a slow drag that does not start momentum', async () => {
    const onChange = jest.fn()
    await render(<Picker columns={[[1, 2, 3]]} onChange={onChange} />)

    await act(async () => {
      screen.getByTestId('picker-scroll-0').props.onScrollEndDrag({
        nativeEvent: { contentOffset: { x: 0, y: 53 }, velocity: { x: 0, y: 0 } },
      })
    })

    expect(onChange).toHaveBeenCalledWith([2], [{ label: 2, value: 2 }])
  })

  it('uses animated scrolling for taps and immediate scrolling for initial positioning', async () => {
    const scrollTo = jest.spyOn(NativeScrollView.prototype, 'scrollTo')
    await render(<Picker columns={[[1, 2, 3]]} />)

    scrollTo.mockClear()
    await press(screen.getByTestId('picker-item-0-2'))

    expect(scrollTo).toHaveBeenCalledWith({ y: 88, animated: true })
    scrollTo.mockRestore()
  })

  it.each(['layout-first', 'content-first'] as const)(
    'positions the Android wheel after initial layout and content measurement (%s)',
    async (order) => {
      const platformOsSpy = jest.replaceProperty(Platform, 'OS', 'android')
      const scrollTo = jest.spyOn(NativeScrollView.prototype, 'scrollTo')
      const view = await render(
        <Picker columns={[Array.from({ length: 10 }, (_, value) => value)]} defaultValue={[4]} />,
      )
      const scroll = screen.getByTestId('picker-scroll-0')
      scrollTo.mockClear()

      const fireLayout = () =>
        scroll.props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 220 } } })
      const fireContentSize = (height: number) => scroll.props.onContentSizeChange(320, height)

      await act(async () => {
        if (order === 'layout-first') {
          fireLayout()
          fireContentSize(100)
        } else {
          fireContentSize(100)
          fireLayout()
        }
      })
      expect(scrollTo).not.toHaveBeenCalled()

      await act(async () => {
        fireContentSize(616)
      })

      expect(scrollTo).toHaveBeenCalledWith({ y: 4 * 44, animated: false })

      await view.unmount()
      scrollTo.mockRestore()
      platformOsSpy.restore()
    },
  )

  it('ignores programmatic Android momentum ends but commits a user drag', async () => {
    const platformOsSpy = jest.replaceProperty(Platform, 'OS', 'android')
    const onChange = jest.fn()
    const scrollTo = jest.spyOn(NativeScrollView.prototype, 'scrollTo')
    const view = await render(
      <Picker
        columns={[Array.from({ length: 10 }, (_, value) => value)]}
        defaultValue={[4]}
        onChange={onChange}
      />,
    )
    const scroll = screen.getByTestId('picker-scroll-0')
    scrollTo.mockClear()

    await act(async () => {
      scroll.props.onMomentumScrollEnd({ nativeEvent: { contentOffset: { x: 0, y: 0 } } })
    })
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByTestId('picker-item-0-4').props.accessibilityState.selected).toBe(true)

    await act(async () => {
      scroll.props.onLayout({
        nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 220 } },
      })
      scroll.props.onContentSizeChange(320, 616)
    })
    expect(scrollTo).toHaveBeenCalledWith({ y: 4 * 44, animated: false })

    await act(async () => {
      scroll.props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 4 * 44 } } })
      scroll.props.onMomentumScrollEnd({ nativeEvent: { contentOffset: { x: 0, y: 0 } } })
    })
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByTestId('picker-item-0-4').props.accessibilityState.selected).toBe(true)

    await act(async () => {
      scroll.props.onScrollBeginDrag({ nativeEvent: { contentOffset: { x: 0, y: 4 * 44 } } })
      scroll.props.onMomentumScrollBegin({ nativeEvent: { contentOffset: { x: 0, y: 4 * 44 } } })
      scroll.props.onMomentumScrollEnd({ nativeEvent: { contentOffset: { x: 0, y: 2 * 44 } } })
    })
    expect(onChange).toHaveBeenCalledWith([2], [{ label: 2, value: 2 }])

    await view.unmount()
    scrollTo.mockRestore()
    platformOsSpy.restore()
  })

  it('keeps snap interval momentum enabled for multi-row flicks', async () => {
    await render(<Picker columns={[[1, 2, 3]]} />)
    const props = screen.getByTestId('picker-scroll-0').props

    expect(props.disableIntervalMomentum).toBeUndefined()
    expect(props.snapToInterval).toBe(44)
    expect(props.snapToAlignment).toBe('start')
    expect(props.decelerationRate).toBe(Platform.OS === 'ios' ? 'normal' : 0.985)
  })

  it('uses the five-row Vant-style wheel by default', async () => {
    await render(<Picker columns={[[1, 2, 3, 4, 5]]} />)

    expect(StyleSheet.flatten(screen.getByTestId('picker-body').props.style)?.height).toBe(220)
    expect(StyleSheet.flatten(screen.getByTestId('picker-body').props.style)).toMatchObject({
      flexDirection: 'row',
      overflow: 'hidden',
      position: 'relative',
    })
    expect(StyleSheet.flatten(screen.getByTestId('picker-toolbar').props.style)).toMatchObject({
      height: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      borderBottomWidth: StyleSheet.hairlineWidth,
    })
    expect(StyleSheet.flatten(screen.getByTestId('picker-column-0').props.style)).toMatchObject({
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
    })
    expect(screen.getByTestId('picker-toolbar').props.className).toContain('h-11')
    expect(StyleSheet.flatten(screen.getByTestId('picker-indicator').props.style)).toMatchObject({
      position: 'absolute',
      left: 16,
      right: 16,
      height: 44,
      top: 88,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
    })
    expect(screen.getByTestId('picker-mask-top-0').props.pointerEvents).toBe('none')
    const topMasks = screen.getAllByTestId(/^picker-mask-top-/)
    const bottomMasks = screen.getAllByTestId(/^picker-mask-bottom-/)
    expect(topMasks).toHaveLength(8)
    expect(bottomMasks).toHaveLength(8)
    for (const masks of [topMasks, bottomMasks]) {
      const layerStyles = masks.map((mask) => StyleSheet.flatten(mask.props.style))
      expect(layerStyles.reduce((height, style) => height + (style?.height ?? 0), 0)).toBe(88)
      expect(layerStyles.every((style) => (style?.opacity ?? 0) < 1)).toBe(true)
      expect(layerStyles[0]?.opacity).toBeCloseTo(0.64)
      expect(layerStyles[7]?.opacity).toBeCloseTo(0.04)
    }
    expect(
      StyleSheet.flatten(screen.getByTestId('picker-option-0-0').props.style),
    ).not.toHaveProperty('backgroundColor')
  })

  it('keeps the initially selected row fully visible on non-iOS platforms', async () => {
    const platformOsSpy = jest.replaceProperty(Platform, 'OS', 'android')
    await render(
      <Picker columns={[[1, 2, { label: 3, value: 3, disabled: true }]]} defaultValue={[2]} />,
    )

    expect(StyleSheet.flatten(screen.getByTestId('picker-option-0-1').props.style)?.opacity).toBe(1)
    expect(StyleSheet.flatten(screen.getByTestId('picker-option-0-0').props.style)?.opacity).toBe(
      0.72,
    )
    expect(StyleSheet.flatten(screen.getByTestId('picker-option-0-2').props.style)?.opacity).toBe(
      0.4,
    )

    platformOsSpy.restore()
  })

  it.each([44, 50])(
    'recovers an idle wheel stopped at disabled or half-row offset (%s)',
    async (offsetY) => {
      jest.useFakeTimers()
      const onChange = jest.fn()
      const scrollTo = jest.spyOn(NativeScrollView.prototype, 'scrollTo')
      const view = await render(
        <Picker
          columns={[[1, { label: 'Disabled', value: 2, disabled: true }, 3]]}
          defaultValue={[3]}
          onChange={onChange}
        />,
      )
      const scroll = screen.getByTestId('picker-scroll-0')
      scrollTo.mockClear()

      await act(async () => {
        scroll.props.onScrollBeginDrag({ nativeEvent: { contentOffset: { x: 0, y: 0 } } })
        scroll.props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: offsetY } } })
        jest.runAllTicks()
        jest.advanceTimersByTime(160)
      })

      expect(onChange).toHaveBeenCalledWith([1], [{ label: 1, value: 1 }])
      expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: true })
      expect(screen.getByTestId('picker-item-0-0').props.accessibilityState.selected).toBe(true)

      await view.unmount()
      scrollTo.mockRestore()
      jest.useRealTimers()
    },
  )

  it('windows large columns and selects options after scrolling to a new window', async () => {
    const options = Array.from({ length: 300 }, (_, value) => ({ label: `${value}`, value }))
    const onChange = jest.fn()
    await render(<Picker columns={[options]} onChange={onChange} />)
    expect(screen.getAllByTestId(/^picker-item-0-/).length).toBeLessThanOrEqual(25)

    await act(async () => {
      screen.getByTestId('picker-scroll-0').props.onScroll({
        nativeEvent: { contentOffset: { x: 0, y: 2 * 44 } },
      })
    })
    expect(screen.getAllByTestId(/^picker-item-0-/)).toHaveLength(12)

    await act(async () => {
      screen.getByTestId('picker-scroll-0').props.onScroll({
        nativeEvent: { contentOffset: { x: 0, y: 4 * 44 } },
      })
    })
    expect(screen.getAllByTestId(/^picker-item-0-/).length).toBeGreaterThan(12)

    await act(async () => {
      screen.getByTestId('picker-scroll-0').props.onScroll({
        nativeEvent: { contentOffset: { x: 0, y: 150 * 44 } },
      })
    })
    expect(screen.getByTestId('picker-item-0-150')).toBeTruthy()
    expect(screen.getAllByTestId(/^picker-item-0-/).length).toBeLessThanOrEqual(25)

    await act(async () => {
      screen.getByTestId('picker-scroll-0').props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { x: 0, y: 150 * 44 } },
      })
    })
    expect(onChange).toHaveBeenCalledWith([150], [options[150]])

    await act(async () => {
      screen.getByTestId('picker-scroll-0').props.onScroll({
        nativeEvent: { contentOffset: { x: 0, y: 299 * 44 } },
      })
    })
    expect(screen.getByTestId('picker-item-0-299')).toBeTruthy()
    await act(async () => {
      screen.getByTestId('picker-scroll-0').props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { x: 0, y: 299 * 44 } },
      })
    })
    expect(onChange).toHaveBeenLastCalledWith([299], [options[299]])
  })
})
