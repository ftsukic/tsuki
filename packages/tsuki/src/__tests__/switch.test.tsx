/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import type { ComponentProps, ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import * as Reanimated from 'react-native-reanimated'
import { ConfigProvider, Switch, TsukiProvider } from '..'

const withTiming = Reanimated.withTiming as jest.Mock

function themed(children: ReactNode, theme?: ComponentProps<typeof TsukiProvider>['theme']) {
  return (
    <TsukiProvider scheme="light" theme={theme}>
      {children}
    </TsukiProvider>
  )
}

function styleOf(node: { props: { style?: StyleProp<ViewStyle> } }) {
  return StyleSheet.flatten(node.props.style)
}

beforeEach(() => {
  withTiming.mockClear()
  withTiming.mockImplementation((target: number) => target)
})

it('supports controlled and uncontrolled values, including custom active and inactive values', async () => {
  const controlledChange = jest.fn()
  const view = await render(
    themed(
      <Switch
        accessibilityLabel="Controlled mode"
        activeValue="enabled"
        inactiveValue="disabled"
        testID="controlled-switch"
        value="disabled"
        onChange={controlledChange}
      />,
    ),
  )

  expect(
    screen.getByRole('switch', { name: 'Controlled mode' }).props.accessibilityState.checked,
  ).toBe(false)
  await fireEvent.press(screen.getByTestId('controlled-switch'))
  expect(controlledChange).toHaveBeenCalledWith('enabled')
  expect(screen.getByTestId('controlled-switch').props.accessibilityState.checked).toBe(false)

  await view.rerender(
    themed(
      <Switch
        accessibilityLabel="Controlled mode"
        activeValue="enabled"
        inactiveValue="disabled"
        testID="controlled-switch"
        value="enabled"
        onChange={controlledChange}
      />,
    ),
  )
  expect(screen.getByTestId('controlled-switch').props.accessibilityState.checked).toBe(true)

  await render(
    themed(
      <Switch
        activeValue={1}
        defaultValue={0}
        inactiveValue={0}
        testID="uncontrolled-switch"
        onChange={controlledChange}
      />,
    ),
  )
  await fireEvent.press(screen.getByTestId('uncontrolled-switch'))
  expect(screen.getByTestId('uncontrolled-switch').props.accessibilityState.checked).toBe(true)
  expect(controlledChange).toHaveBeenLastCalledWith(1)
})

it('blocks disabled and loading presses and exposes the native switch state', async () => {
  const onChange = jest.fn()
  await render(
    themed(
      <>
        <Switch disabled testID="disabled-switch" onChange={onChange} />
        <Switch loading testID="loading-switch" onChange={onChange} />
      </>,
    ),
  )

  const disabled = screen.getByTestId('disabled-switch')
  const loading = screen.getByTestId('loading-switch')
  expect(disabled.props.accessibilityRole).toBe('switch')
  expect(disabled.props.accessibilityState).toMatchObject({ checked: false, disabled: true })
  expect(loading.props.accessibilityState).toMatchObject({
    checked: false,
    disabled: true,
    busy: true,
  })
  await fireEvent.press(disabled)
  await fireEvent.press(loading)
  expect(onChange).not.toHaveBeenCalled()
})

it('supports synchronous and asynchronous beforeChange decisions and ignores stale requests', async () => {
  const onChange = jest.fn()
  type BeforeChange = NonNullable<ComponentProps<typeof Switch>['beforeChange']>
  const beforeChange = jest
    .fn<ReturnType<BeforeChange>, Parameters<BeforeChange>>()
    .mockReturnValueOnce(false)
    .mockReturnValueOnce(true)
  await render(
    themed(<Switch testID="sync-switch" beforeChange={beforeChange} onChange={onChange} />),
  )

  await fireEvent.press(screen.getByTestId('sync-switch'))
  expect(onChange).not.toHaveBeenCalled()
  await fireEvent.press(screen.getByTestId('sync-switch'))
  expect(onChange).toHaveBeenCalledWith(true)

  const resolvers: Array<(allowed: boolean) => void> = []
  const asyncChange = jest.fn()
  const asyncBeforeChange = jest.fn(
    () =>
      new Promise<boolean>((resolve) => {
        resolvers.push(resolve)
      }),
  )
  await render(
    themed(
      <Switch testID="async-switch" beforeChange={asyncBeforeChange} onChange={asyncChange} />,
    ),
  )

  await fireEvent.press(screen.getByTestId('async-switch'))
  await fireEvent.press(screen.getByTestId('async-switch'))
  expect(asyncBeforeChange).toHaveBeenCalledTimes(2)

  await act(async () => resolvers[0]?.(true))
  expect(asyncChange).not.toHaveBeenCalled()
  await act(async () => resolvers[1]?.(false))
  expect(asyncChange).not.toHaveBeenCalled()
  expect(screen.getByTestId('async-switch').props.accessibilityState.checked).toBe(false)

  await fireEvent.press(screen.getByTestId('async-switch'))
  await act(async () => resolvers[2]?.(true))
  expect(asyncChange).toHaveBeenCalledWith(true)
  expect(screen.getByTestId('async-switch').props.accessibilityState.checked).toBe(true)
})

it('invalidates a pending beforeChange when a controlled value changes and swallows rejection', async () => {
  let resolveChange!: (allowed: boolean) => void
  const onChange = jest.fn()
  const beforeChange = jest.fn(
    () =>
      new Promise<boolean>((resolve) => {
        resolveChange = resolve
      }),
  )
  const view = await render(
    themed(
      <Switch
        testID="controlled-async-switch"
        value={false}
        beforeChange={beforeChange}
        onChange={onChange}
      />,
    ),
  )

  await fireEvent.press(screen.getByTestId('controlled-async-switch'))
  await view.rerender(
    themed(
      <Switch
        testID="controlled-async-switch"
        value={true}
        beforeChange={beforeChange}
        onChange={onChange}
      />,
    ),
  )
  await act(async () => resolveChange(true))
  expect(onChange).not.toHaveBeenCalled()

  const reject = jest.fn(() => Promise.reject(new Error('rejected')))
  await view.rerender(themed(<Switch testID="reject-switch" beforeChange={reject} />))
  await fireEvent.press(screen.getByTestId('reject-switch'))
  await act(async () => Promise.resolve())
  expect(screen.getByTestId('reject-switch').props.accessibilityState.checked).toBe(false)
})

it('uses preset and numeric geometry, theme values, colors, semantic slots, and explicit style priority', async () => {
  await render(
    <TsukiProvider scheme="light">
      <>
        <Switch size="small" testID="small-switch" />
        <Switch size="large" testID="large-switch" />
        <Switch size={30} testID="numeric-switch" />
        <ConfigProvider
          theme={{
            semantic: { colorPrimary: '#7c3aed' },
            components: { Switch: { width: 60, height: 30, inactiveColor: '#222222' } },
          }}
        >
          <Switch
            activeColor="#00aa00"
            className="consumer-root-class"
            classNames={{ root: 'consumer-root-slot', track: 'consumer-track-slot' }}
            inactiveColor="#aa0000"
            styles={{
              root: { opacity: 0.75 },
              track: { backgroundColor: '#123456', borderRadius: 4 },
              thumb: { width: 12, transform: [{ translateY: 1 }] },
            }}
            style={{ opacity: 0.5 }}
            testID="themed-switch"
          />
        </ConfigProvider>
      </>
    </TsukiProvider>,
  )

  expect(styleOf(screen.getByTestId('small-switch-track'))).toMatchObject({ width: 32, height: 20 })
  expect(styleOf(screen.getByTestId('large-switch-track'))).toMatchObject({ width: 52, height: 32 })
  expect(styleOf(screen.getByTestId('numeric-switch-track'))).toMatchObject({
    width: 55,
    height: 30,
  })
  const themedSwitch = screen.getByTestId('themed-switch')
  const track = screen.getByTestId('themed-switch-track')
  expect(themedSwitch.props.className).toContain('consumer-root-class')
  expect(themedSwitch.props.className).toContain('consumer-root-slot')
  expect(themedSwitch.props.style).toEqual([[{ opacity: 0.75 }, { opacity: 0.5 }], {}])
  expect(track.props.className).toContain('consumer-track-slot')
  expect(styleOf(track)).toMatchObject({
    width: 60,
    height: 30,
    borderRadius: 4,
    backgroundColor: '#123456',
  })
  expect(styleOf(screen.getByTestId('themed-switch-thumb'))).toMatchObject({ width: 12 })
})

it('animates with the theme duration and settles immediately when motion is disabled or reduced', async () => {
  await render(themed(<Switch testID="animated-switch" />))
  expect(withTiming.mock.calls[0]?.[0]).toBe(0)
  expect(withTiming.mock.calls[0]?.[1]).toMatchObject({ duration: 180 })
  await fireEvent.press(screen.getByTestId('animated-switch'))
  expect(withTiming.mock.calls.at(-1)?.[0]).toBe(1)
  expect(withTiming.mock.calls.at(-1)?.[1]).toMatchObject({ duration: 180 })

  withTiming.mockClear()
  await render(
    <TsukiProvider scheme="light" theme={{ motion: { enabled: false } }}>
      <Switch testID="motion-disabled-switch" />
    </TsukiProvider>,
  )
  expect(withTiming).not.toHaveBeenCalled()

  await render(
    <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
      <Switch testID="reduced-motion-switch" />
    </TsukiProvider>,
  )
  expect(withTiming).not.toHaveBeenCalled()
})
