import { act, fireEvent, render, screen } from '@testing-library/react-native'
import * as Reanimated from 'react-native-reanimated'
import { StyleSheet, Text, View } from 'react-native'
import { Segmented, TsukiProvider } from '..'

const withTiming = Reanimated.withTiming as jest.Mock

beforeEach(() => {
  withTiming.mockClear()
  withTiming.mockImplementation((target: number) => target)
})

async function pressOption(index: number) {
  fireEvent.press(screen.getAllByRole('radio')[index])
  await Promise.resolve()
}

async function layoutOption(index: number, x: number, width: number) {
  await act(async () => {
    screen.getAllByRole('radio')[index].props.onLayout({
      nativeEvent: { layout: { x, width, y: 0, height: 40 } },
    })
  })
}

describe('Segmented', () => {
  it('normalizes string and number options and selects the first enabled by default', async () => {
    const onChange = jest.fn()
    await render(
      <Segmented
        onChange={onChange}
        options={[{ label: 'Unavailable', value: 'off', disabled: true }, 'all', 2]}
      />,
    )

    const options = screen.getAllByRole('radio')
    expect(options[0].props.accessibilityState).toEqual({ disabled: true, selected: false })
    expect(options[1].props.accessibilityState).toEqual({ disabled: false, selected: true })

    await pressOption(2)

    expect(onChange).toHaveBeenCalledWith(2)
    expect(screen.getAllByRole('radio')[2].props.accessibilityState?.selected).toBe(true)
  })

  it('keeps the selection controlled until the owner changes value', async () => {
    const onChange = jest.fn()
    const options = ['one', 'two'] as const
    const view = await render(<Segmented value="one" onChange={onChange} options={options} />)

    await pressOption(1)
    expect(onChange).toHaveBeenCalledWith('two')
    expect(screen.getAllByRole('radio')[0].props.accessibilityState?.selected).toBe(true)

    await view.rerender(<Segmented value="two" onChange={onChange} options={options} />)
    expect(screen.getAllByRole('radio')[1].props.accessibilityState?.selected).toBe(true)
  })

  it('uses defaultValue for an uncontrolled selection', async () => {
    const onChange = jest.fn()
    await render(<Segmented defaultValue={2} onChange={onChange} options={['one', 2]} />)

    expect(screen.getAllByRole('radio')[1].props.accessibilityState?.selected).toBe(true)
    await pressOption(0)

    expect(onChange).toHaveBeenCalledWith('one')
    expect(screen.getAllByRole('radio')[0].props.accessibilityState?.selected).toBe(true)
  })

  it('renders object labels and icons and honors option size classes', async () => {
    await render(
      <Segmented
        size="large"
        options={[
          { label: 'All', value: 'all', icon: <Text>✓</Text> },
          { label: 'Unread', value: 'unread' },
        ]}
      />,
    )

    expect(screen.getByText('✓')).toBeTruthy()
    expect(screen.getByText('All').props.className).toContain(
      'text-tsuki-segmented-large-font-size',
    )
    expect(screen.getAllByRole('radio')[0].props.className).toContain('h-10')
  })

  it('stretches in block mode and gives options equal flex', async () => {
    await render(<Segmented testID="block" block options={['one', 'two', 'three']} />)

    expect(screen.getByTestId('block').props.className).toContain('w-full')
    expect(
      screen
        .getAllByRole('radio')
        .every((option) => StyleSheet.flatten(option.props.style)?.flex === 1),
    ).toBe(true)
  })

  it('blocks presses for disabled options and a disabled control', async () => {
    const onChange = jest.fn()
    await render(
      <>
        <Segmented
          testID="partial"
          onChange={onChange}
          options={[
            { label: 'Disabled', value: 'disabled', disabled: true },
            { label: 'Enabled', value: 'enabled' },
          ]}
        />
        <Segmented testID="whole" disabled onChange={onChange} options={['one', 'two']} />
      </>,
    )

    await pressOption(0)
    await pressOption(3)

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByTestId('partial').props.accessibilityState?.disabled).toBe(false)
    expect(screen.getByTestId('whole').props.accessibilityState?.disabled).toBe(true)
    expect(screen.getAllByRole('radio')[0].props.accessibilityState?.disabled).toBe(true)
  })

  it('animates the indicator through MotionConfig after layout is measured', async () => {
    await render(
      <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'never' } }}>
        <Segmented testID="animated" options={['one', 'two']} />
      </TsukiProvider>,
    )

    await layoutOption(0, 2, 50)
    await layoutOption(1, 52, 60)
    withTiming.mockClear()

    await pressOption(1)

    expect(withTiming).toHaveBeenNthCalledWith(
      1,
      52,
      expect.objectContaining({ duration: 180 }),
      expect.any(Function),
    )
    expect(withTiming).toHaveBeenNthCalledWith(
      2,
      60,
      expect.objectContaining({ duration: 180 }),
      expect.any(Function),
    )
    expect(screen.getByTestId('animated-indicator')).toBeTruthy()
  })

  it('moves immediately when reduced motion is always enabled', async () => {
    await render(
      <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
        <Segmented options={['one', 'two']} />
      </TsukiProvider>,
    )

    await layoutOption(0, 2, 50)
    await layoutOption(1, 52, 60)
    withTiming.mockClear()
    await pressOption(1)

    expect(withTiming).not.toHaveBeenCalled()
    expect(screen.getAllByRole('radio')[1].props.accessibilityState?.selected).toBe(true)
  })

  it('uses a raised dark indicator color and edge highlight over the dark track', async () => {
    await render(
      <TsukiProvider scheme="dark">
        <Segmented testID="dark-segmented" options={['one', 'two']} />
      </TsukiProvider>,
    )

    await layoutOption(0, 2, 50)

    const indicatorStyle = StyleSheet.flatten(
      screen.getByTestId('dark-segmented-indicator').props.style,
    )
    expect(indicatorStyle).toMatchObject({
      backgroundColor: '#48484D',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: 'rgba(255, 255, 255, 0.12)',
      shadowOpacity: 0.28,
    })
    expect(indicatorStyle.backgroundColor).not.toBe('#2E2E30')
  })

  it('honors semantic classes and native style precedence', async () => {
    await render(
      <Segmented
        testID="styled"
        className="mx-4"
        classNames={{ root: 'p-2', label: 'font-bold' }}
        style={{ opacity: 0.8 }}
        styles={{ root: { opacity: 0.5 }, label: { letterSpacing: 1 } }}
        options={['one', 'two']}
      />,
    )

    const root = screen.getByTestId('styled')
    expect(root.props.className).toContain('mx-4')
    expect(root.props.className).toContain('p-2')
    expect(StyleSheet.flatten(root.props.style).opacity).toBe(0.8)
    expect(StyleSheet.flatten(screen.getByText('one').props.style).letterSpacing).toBe(1)
  })

  it('applies selected label classes and styles after the base label slot', async () => {
    await render(
      <Segmented
        options={['selected', 'idle']}
        classNames={{ label: 'text-gray-500', selectedLabel: 'text-white' }}
        styles={{
          label: { color: '#888888' },
          selectedLabel: { color: '#ffffff', fontWeight: '600' },
        }}
      />,
    )

    const selected = screen.getByText('selected')
    const idle = screen.getByText('idle')
    expect(selected.props.className).toContain('text-white')
    expect(selected.props.className).not.toContain('text-gray-500')
    expect(StyleSheet.flatten(selected.props.style)).toMatchObject({
      color: '#ffffff',
      fontWeight: '600',
    })
    expect(StyleSheet.flatten(idle.props.style)).toMatchObject({ color: '#888888' })
  })

  it('exposes radiogroup and radio accessibility semantics', async () => {
    await render(
      <Segmented
        testID="accessible"
        accessibilityLabel="Display mode"
        accessibilityState={{ busy: true }}
        options={[
          { label: <View />, value: 'cards', accessibilityLabel: 'Cards' },
          { label: 'List', value: 'list' },
        ]}
      />,
    )

    expect(screen.getByTestId('accessible').props.accessibilityRole).toBe('radiogroup')
    expect(screen.getByTestId('accessible').props.accessibilityState).toEqual({
      busy: true,
      disabled: false,
    })
    expect(screen.getByRole('radio', { name: 'Cards' }).props.accessibilityState).toEqual({
      disabled: false,
      selected: true,
    })
    expect(screen.getByRole('radio', { name: 'List' })).toBeTruthy()
  })
})
