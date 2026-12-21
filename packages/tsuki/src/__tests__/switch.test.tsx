/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import * as Reanimated from 'react-native-reanimated'
import { ConfigProvider, Switch, TsukiProvider } from '..'
import { getDefaultTheme } from '../theme/defaults'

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

function normalizedColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const rgba = value.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/)
  if (!rgba) return value.toLowerCase()
  return `#${rgba
    .slice(1, 4)
    .map((part) => Number(part).toString(16).padStart(2, '0'))
    .join('')}`
}

function findIndicatorColor(node: unknown): string | undefined {
  if (!node || typeof node !== 'object') return undefined
  const current = node as {
    type?: unknown
    props?: { stroke?: unknown }
    children?: unknown[]
  }
  if (current.type === 'RNSVGCircle') {
    const stroke = current.props?.stroke
    if (typeof stroke === 'string') return normalizedColor(stroke)
    if (
      stroke &&
      typeof stroke === 'object' &&
      typeof (stroke as { payload?: unknown }).payload === 'number'
    ) {
      return `#${((stroke as { payload: number }).payload & 0xffffff)
        .toString(16)
        .padStart(6, '0')}`
    }
  }
  for (const child of current.children ?? []) {
    const found = findIndicatorColor(child)
    if (found) return found
  }
  return undefined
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
  expect(styleOf(themedSwitch).opacity).toBe(0.5)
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

it('renders a visible loading indicator in active, inactive, light, and dark states', async () => {
  await render(
    <>
      <TsukiProvider scheme="light">
        <Switch loading defaultValue testID="light-loading-on" />
        <Switch loading defaultValue={false} testID="light-loading-off" />
        <Switch loading defaultValue activeColor="#00aa00" testID="light-loading-custom" />
      </TsukiProvider>
      <TsukiProvider scheme="dark">
        <Switch loading defaultValue testID="dark-loading-on" />
        <Switch loading defaultValue={false} testID="dark-loading-off" />
      </TsukiProvider>
    </>,
  )

  const cases = [
    { loadingColor: '#165dff', testID: 'light-loading-on', thumbColor: '#ffffff' },
    { loadingColor: '#4e5969', testID: 'light-loading-off', thumbColor: '#ffffff' },
    { loadingColor: '#00aa00', testID: 'light-loading-custom', thumbColor: '#ffffff' },
    { loadingColor: '#3c7eff', testID: 'dark-loading-on', thumbColor: '#e5e6eb' },
    { loadingColor: '#232324', testID: 'dark-loading-off', thumbColor: '#a9aeb8' },
  ]

  for (const { loadingColor, testID, thumbColor } of cases) {
    const loading = screen.getByTestId(`${testID}-loading`, { includeHiddenElements: true })
    const thumb = screen.getByTestId(`${testID}-thumb`)
    expect(loading.props.accessibilityRole).toBe('progressbar')
    const indicatorColor = findIndicatorColor(loading)
    expect(indicatorColor).toBe(loadingColor)
    expect(normalizedColor(styleOf(thumb).backgroundColor)).toBe(thumbColor)
    expect(indicatorColor).not.toBe(normalizedColor(styleOf(thumb).backgroundColor))
  }
})

it('uses thumb-relative Switch loading size unless the prop or theme provides an override', async () => {
  const view = await render(
    <>
      <Switch loading size="small" testID="default-small-loading-size" />
      <Switch loading size="medium" testID="default-medium-loading-size" />
      <Switch loading size="large" testID="default-large-loading-size" />
      <TsukiProvider theme={{ components: { Switch: { loadingSize: 20 } } }}>
        <Switch loading testID="theme-loading-size" />
        <Switch loading loadingSize={26} testID="prop-loading-size" />
      </TsukiProvider>
    </>,
  )

  const testIDs = [
    'default-small-loading-size',
    'default-medium-loading-size',
    'default-large-loading-size',
    'theme-loading-size',
    'prop-loading-size',
  ]
  const loadingSizes = testIDs.map((testID) => {
    const progressBar = screen.getByTestId(`${testID}-loading`, { includeHiddenElements: true })
    const indicator = progressBar.queryAll((instance) => {
      const style = StyleSheet.flatten(instance.props.style)
      return typeof style?.width === 'number' && style.width === style.height
    })[0]
    return StyleSheet.flatten(indicator?.props.style)?.width
  })
  expect(loadingSizes).toEqual([10, 12, 16, 20, 26])
  expect(view.root).toBeTruthy()
})

it('keeps an async beforeChange alive while inline loading state rerenders and calls the latest onChange', async () => {
  let release!: () => void
  const pending = new Promise<void>((resolve) => {
    release = resolve
  })
  const firstChange = jest.fn()
  const secondChange = jest.fn()

  function LoadingHarness({ onChange }: { onChange: (value: boolean) => void }) {
    const [loading, setLoading] = useState(false)
    return (
      <Switch
        testID="async-loading-switch"
        loading={loading}
        beforeChange={async () => {
          setLoading(true)
          await pending
          setLoading(false)
          return true
        }}
        onChange={onChange}
      />
    )
  }

  const view = await render(themed(<LoadingHarness onChange={firstChange} />))
  await fireEvent.press(screen.getByTestId('async-loading-switch'))
  expect(screen.getByTestId('async-loading-switch').props.accessibilityState).toMatchObject({
    checked: false,
    disabled: true,
    busy: true,
  })
  expect(
    screen.getByTestId('async-loading-switch-loading', { includeHiddenElements: true }),
  ).toBeTruthy()

  await view.rerender(themed(<LoadingHarness onChange={secondChange} />))

  await act(async () => {
    release()
    await pending
    await Promise.resolve()
    await Promise.resolve()
  })

  expect(secondChange).toHaveBeenCalledWith(true)
  expect(firstChange).not.toHaveBeenCalled()
  const root = screen.getByTestId('async-loading-switch')
  expect(root.props.accessibilityState).toMatchObject({ checked: true, busy: false })
  expect(
    screen.queryByTestId('async-loading-switch-loading', { includeHiddenElements: true }),
  ).toBeNull()
})

it('invalidates a pending beforeChange when disabled changes', async () => {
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
      <Switch testID="disabled-async-switch" beforeChange={beforeChange} onChange={onChange} />,
    ),
  )

  await fireEvent.press(screen.getByTestId('disabled-async-switch'))
  await view.rerender(
    themed(
      <Switch
        disabled
        testID="disabled-async-switch"
        beforeChange={beforeChange}
        onChange={onChange}
      />,
    ),
  )
  await act(async () => resolveChange(true))
  expect(onChange).not.toHaveBeenCalled()
  expect(screen.getByTestId('disabled-async-switch').props.accessibilityState).toMatchObject({
    checked: false,
    disabled: true,
  })
})

it('applies disabled opacity without press feedback override and does not dim pure loading', async () => {
  const onChange = jest.fn()
  await render(
    themed(
      <>
        <Switch disabled testID="disabled-opacity-switch" onChange={onChange} />
        <ConfigProvider theme={{ components: { Switch: { disabledOpacity: 0.25 } } }}>
          <Switch disabled testID="disabled-custom-opacity-switch" />
          <Switch
            disabled
            styles={{ root: { opacity: 0.6 } }}
            style={{ opacity: 0.55 }}
            testID="disabled-style-priority-switch"
          />
        </ConfigProvider>
        <Switch loading testID="loading-opacity-switch" onChange={onChange} />
      </>,
    ),
  )

  const disabled = screen.getByTestId('disabled-opacity-switch')
  expect(disabled.props.className).toContain('opacity-tsuki-switch-disabled-opacity')
  expect(styleOf(disabled).opacity).toBe(0.4)
  expect(styleOf(screen.getByTestId('disabled-custom-opacity-switch')).opacity).toBe(0.25)
  expect(styleOf(screen.getByTestId('disabled-style-priority-switch')).opacity).toBe(0.55)

  const loading = screen.getByTestId('loading-opacity-switch')
  expect(loading.props.className).not.toContain('opacity-tsuki-switch-disabled-opacity')
  expect(styleOf(loading).opacity).toBeUndefined()
  expect(loading.props.accessibilityState).toMatchObject({
    checked: false,
    disabled: true,
    busy: true,
  })

  await fireEvent.press(disabled)
  await fireEvent.press(loading)
  expect(onChange).not.toHaveBeenCalled()
})

it('adapts the dark-mode thumb color and respects explicit thumb overrides', async () => {
  await render(
    <>
      <TsukiProvider scheme="dark">
        <Switch defaultValue testID="dark-thumb-on" />
        <Switch testID="dark-thumb-off" />
        <ConfigProvider theme={{ components: { Switch: { thumbColor: '#ff0000' } } }}>
          <Switch defaultValue testID="dark-thumb-token-override" />
        </ConfigProvider>
        <ConfigProvider theme={{ components: { Switch: { thumbColor: '#E5E6EB' } } }}>
          <Switch
            defaultValue
            styles={{ thumb: { backgroundColor: '#00ff00' } }}
            testID="dark-thumb-style-override"
          />
          <Switch
            defaultValue
            classNames={{ thumb: 'bg-red-500' }}
            testID="dark-thumb-class-override"
          />
        </ConfigProvider>
      </TsukiProvider>
      <TsukiProvider scheme="light">
        <Switch defaultValue testID="light-thumb-default" />
      </TsukiProvider>
    </>,
  )

  expect(normalizedColor(styleOf(screen.getByTestId('dark-thumb-on-thumb')).backgroundColor)).toBe(
    '#e5e6eb',
  )
  expect(normalizedColor(styleOf(screen.getByTestId('dark-thumb-off-thumb')).backgroundColor)).toBe(
    '#a9aeb8',
  )
  expect(
    normalizedColor(styleOf(screen.getByTestId('dark-thumb-token-override-thumb')).backgroundColor),
  ).toBe('#ff0000')
  expect(
    normalizedColor(styleOf(screen.getByTestId('dark-thumb-style-override-thumb')).backgroundColor),
  ).toBe('#00ff00')

  const classOverrideThumb = screen.getByTestId('dark-thumb-class-override-thumb')
  expect(classOverrideThumb.props.className).toContain('bg-red-500')
  expect(styleOf(classOverrideThumb).backgroundColor).toBeUndefined()

  expect(
    normalizedColor(styleOf(screen.getByTestId('light-thumb-default-thumb')).backgroundColor),
  ).toBe('#ffffff')
  expect(getDefaultTheme('light').components.Switch).toMatchObject({
    inactiveColor: '#E5E6EB',
    thumbColor: '#ffffff',
    inactiveThumbColor: '#ffffff',
    loadingColor: '#4E5969',
  })
  expect(getDefaultTheme('dark').components.Switch).toMatchObject({
    inactiveColor: '#3D3D40',
    thumbColor: '#E5E6EB',
    inactiveThumbColor: '#A9AEB8',
    loadingColor: '#232324',
  })
})

it('updates the animated thumb background when the scheme changes on a mounted switch', async () => {
  const view = await render(
    <TsukiProvider scheme="dark">
      <Switch testID="scheme-rerender-switch" />
    </TsukiProvider>,
  )
  const thumbBackground = () =>
    normalizedColor(styleOf(screen.getByTestId('scheme-rerender-switch-thumb')).backgroundColor)

  expect(thumbBackground()).toBe('#a9aeb8')

  await view.rerender(
    <TsukiProvider scheme="light">
      <Switch testID="scheme-rerender-switch" />
    </TsukiProvider>,
  )
  expect(thumbBackground()).toBe('#ffffff')

  await view.rerender(
    <TsukiProvider scheme="dark">
      <Switch testID="scheme-rerender-switch" />
    </TsukiProvider>,
  )
  expect(thumbBackground()).toBe('#a9aeb8')
})

it('supports deep-groove theme tokens for inactive thumb, active thumb, and loading colors', async () => {
  await render(
    <TsukiProvider scheme="dark">
      <ConfigProvider
        theme={{
          components: {
            Switch: {
              inactiveColor: '#1D2230',
              inactiveThumbColor: '#343B4B',
              thumbColor: '#E5E6EB',
              loadingColor: '#A9AEB8',
            },
          },
        }}
      >
        <Switch testID="deep-groove-off" />
        <Switch defaultValue testID="deep-groove-on" />
        <Switch loading testID="deep-groove-loading-off" />
        <Switch loading defaultValue activeColor="#00aa00" testID="deep-groove-loading-on" />
        <Switch
          defaultValue
          styles={{ thumb: { backgroundColor: '#00ff00' } }}
          testID="deep-groove-style-override"
        />
        <Switch
          defaultValue
          classNames={{ thumb: 'bg-red-500' }}
          testID="deep-groove-class-override"
        />
      </ConfigProvider>
    </TsukiProvider>,
  )

  const thumbColorOf = (testID: string) =>
    normalizedColor(styleOf(screen.getByTestId(`${testID}-thumb`)).backgroundColor)
  const loadingColorOf = (testID: string) =>
    findIndicatorColor(screen.getByTestId(`${testID}-loading`, { includeHiddenElements: true }))

  expect(thumbColorOf('deep-groove-off')).toBe('#343b4b')
  expect(thumbColorOf('deep-groove-on')).toBe('#e5e6eb')
  expect(loadingColorOf('deep-groove-loading-off')).toBe('#a9aeb8')
  expect(loadingColorOf('deep-groove-loading-on')).toBe('#00aa00')
  expect(
    normalizedColor(styleOf(screen.getByTestId('deep-groove-off-track')).backgroundColor),
  ).toBe('#1d2230')
  expect(thumbColorOf('deep-groove-style-override')).toBe('#00ff00')
  const classOverrideThumb = screen.getByTestId('deep-groove-class-override-thumb')
  expect(classOverrideThumb.props.className).toContain('bg-red-500')
  expect(styleOf(classOverrideThumb).backgroundColor).toBeUndefined()
})

it('follows a single theme thumbColor override and honors inactiveThumbColor-only overrides', async () => {
  await render(
    <>
      <TsukiProvider scheme="dark">
        <ConfigProvider theme={{ components: { Switch: { thumbColor: '#ff0000' } } }}>
          <Switch testID="theme-thumb-only-off" />
          <Switch defaultValue testID="theme-thumb-only-on" />
        </ConfigProvider>
      </TsukiProvider>
      <TsukiProvider scheme="light">
        <ConfigProvider theme={{ components: { Switch: { inactiveThumbColor: '#343b4b' } } }}>
          <Switch testID="theme-inactive-thumb-only-off" />
          <Switch defaultValue testID="theme-inactive-thumb-only-on" />
        </ConfigProvider>
      </TsukiProvider>
    </>,
  )

  const thumbColorOf = (testID: string) =>
    normalizedColor(styleOf(screen.getByTestId(`${testID}-thumb`)).backgroundColor)

  expect(thumbColorOf('theme-thumb-only-off')).toBe('#ff0000')
  expect(thumbColorOf('theme-thumb-only-on')).toBe('#ff0000')
  expect(thumbColorOf('theme-inactive-thumb-only-off')).toBe('#343b4b')
  expect(thumbColorOf('theme-inactive-thumb-only-on')).toBe('#ffffff')
})

it('lets component thumb and loading color props override theme tokens', async () => {
  await render(
    <TsukiProvider scheme="dark">
      <ConfigProvider
        theme={{
          components: {
            Switch: {
              inactiveThumbColor: '#343B4B',
              thumbColor: '#E5E6EB',
              loadingColor: '#A9AEB8',
            },
          },
        }}
      >
        <Switch thumbColor="#123456" testID="prop-thumb-off" />
        <Switch defaultValue thumbColor="#123456" testID="prop-thumb-on" />
        <Switch inactiveThumbColor="#abcdef" testID="prop-inactive-thumb-off" />
        <Switch defaultValue inactiveThumbColor="#abcdef" testID="prop-inactive-thumb-on" />
        <Switch loading loadingColor="#fefefe" testID="prop-loading-off" />
        <Switch
          loading
          defaultValue
          activeColor="#00aa00"
          loadingColor="#fefefe"
          testID="prop-loading-on"
        />
        <Switch
          thumbColor="#111111"
          inactiveThumbColor="#222222"
          loading
          loadingColor="#333333"
          testID="prop-all-off"
        />
      </ConfigProvider>
    </TsukiProvider>,
  )

  const thumbColorOf = (testID: string) =>
    normalizedColor(styleOf(screen.getByTestId(`${testID}-thumb`)).backgroundColor)
  const loadingColorOf = (testID: string) =>
    findIndicatorColor(screen.getByTestId(`${testID}-loading`, { includeHiddenElements: true }))

  expect(thumbColorOf('prop-thumb-off')).toBe('#123456')
  expect(thumbColorOf('prop-thumb-on')).toBe('#123456')
  expect(thumbColorOf('prop-inactive-thumb-off')).toBe('#abcdef')
  expect(thumbColorOf('prop-inactive-thumb-on')).toBe('#e5e6eb')
  expect(loadingColorOf('prop-loading-off')).toBe('#fefefe')
  expect(loadingColorOf('prop-loading-on')).toBe('#fefefe')
  expect(thumbColorOf('prop-all-off')).toBe('#222222')
  expect(loadingColorOf('prop-all-off')).toBe('#333333')
})
