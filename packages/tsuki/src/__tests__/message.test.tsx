import type { ReactNode } from 'react'
import { act, cleanup, render, screen } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import * as Reanimated from 'react-native-reanimated'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import * as Worklets from 'react-native-worklets'
import { Message, MessageServiceBridge, TsukiProvider, createMessageService } from '..'
import type { MessageHandle, MessageType } from '..'
import { useOverlayRuntime } from '../overlay/use-overlay-runtime'
import type { OverlayRegistry } from '../overlay/types'
import * as MotionValue from '../motion/useMotionValue'
import { getDefaultTheme } from '../theme/defaults'

jest.mock('../overlay/transition', () => {
  const React = jest.requireActual('react')
  return {
    OverlayEntryTransition: ({ entry }: { entry: { content: ReactNode; mask?: ReactNode } }) =>
      React.createElement(React.Fragment, null, entry.mask, entry.content),
  }
})

afterEach(() => {
  cleanup()
  jest.useRealTimers()
  jest.restoreAllMocks()
})

function mockUiTimerCallbacks() {
  const callbacks: Array<(finished?: boolean) => void> = []
  const createTiming = jest.requireActual('react-native-reanimated')
    .withTiming as typeof Reanimated.withTiming
  jest.spyOn(Worklets, 'scheduleOnRN').mockImplementation(((callback, ...args) => {
    callback(...args)
  }) as typeof Worklets.scheduleOnRN)
  jest.spyOn(Reanimated, 'withTiming').mockImplementation(((target, config, callback) => {
    if (config?.duration === 1 && callback) callbacks.push(callback)
    else callback?.(true)
    return createTiming(target, config)
  }) as typeof Reanimated.withTiming)
  return callbacks
}

it('renders all five types as horizontal top pills below the safe area', async () => {
  const types: MessageType[] = ['info', 'success', 'warning', 'error', 'loading']
  await render(
    <SafeAreaInsetsContext.Provider value={{ top: 24, right: 0, bottom: 0, left: 0 }}>
      <TsukiProvider scheme="light">
        {types.map((type) => (
          <Message
            key={type}
            defaultVisible
            message={`${type} message`}
            type={type}
            testID={type}
          />
        ))}
        <Message defaultVisible message="Offset" topOffset={10} testID="custom-offset" />
      </TsukiProvider>
    </SafeAreaInsetsContext.Provider>,
  )

  const defaultRootStyle = screen.getByTestId('info-root').props.style
  expect(defaultRootStyle).toEqual(
    expect.arrayContaining([expect.objectContaining({ paddingTop: 76 })]),
  )
  expect(screen.getByTestId('custom-offset-root').props.style).toEqual(
    expect.arrayContaining([expect.objectContaining({ paddingTop: 34 })]),
  )

  const containerStyle = screen.getByTestId('info').props.style
  expect(containerStyle).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 12,
        maxWidth: '88%',
        boxShadow: '0px 0px 12px rgba(0, 0, 0, 0.12)',
      }),
    ]),
  )
  expect(screen.getByTestId('info').props.accessibilityRole).toBe('alert')
  expect(screen.getByTestId('loading').props).toMatchObject({
    accessibilityRole: 'progressbar',
    accessibilityState: { busy: true },
  })
  expect(screen.getByTestId('info-icon-content').children.length).toBeGreaterThan(0)
  expect(screen.getByTestId('success-icon-content').children.length).toBeGreaterThan(0)
  expect(screen.getByTestId('warning-icon-content').children.length).toBeGreaterThan(0)
  expect(screen.getByTestId('error-icon-content').children.length).toBeGreaterThan(0)
  expect(StyleSheet.flatten(screen.getByTestId('info').props.style)?.backgroundColor).toBe(
    '#edefff',
  )
  expect(StyleSheet.flatten(screen.getByTestId('warning').props.style)?.backgroundColor).toBe(
    '#fff7ea',
  )
  expect(StyleSheet.flatten(screen.getByTestId('error').props.style)?.backgroundColor).toBe(
    '#fff5f5',
  )
})

it('forwards explicit and theme allowFontScaling to Message text', async () => {
  await render(
    <TsukiProvider theme={{ typography: { allowFontScaling: false } }}>
      <Message defaultVisible message="Theme setting" testID="theme-scaling" />
      <Message
        defaultVisible
        allowFontScaling
        message="Explicit setting"
        testID="explicit-scaling"
      />
    </TsukiProvider>,
  )

  expect(screen.getByTestId('theme-scaling-text').props.allowFontScaling).toBe(false)
  expect(screen.getByTestId('explicit-scaling-text').props.allowFontScaling).toBe(true)
})

it('uses readable light and dark Message theme defaults', () => {
  expect(getDefaultTheme('light').components.Message).toMatchObject({
    infoBackgroundColor: '#edefff',
    infoColor: '#055ffd',
    successBackgroundColor: '#edefff',
    successColor: '#055ffd',
    warningBackgroundColor: '#fff7ea',
    warningColor: '#fa8c16',
    errorBackgroundColor: '#fff5f5',
    errorColor: '#e00000',
    topOffset: 52,
  })
  expect(getDefaultTheme('dark').components.Message).toMatchObject({
    infoBackgroundColor: '#1E2B4A',
    infoColor: '#7AA7FF',
    warningBackgroundColor: '#3D2B17',
    warningColor: '#FFB35C',
    errorBackgroundColor: '#3E1F21',
    errorColor: '#FF7575',
  })
})

it('stacks imperative messages and supports individual update, close, and clear', async () => {
  const service = createMessageService({ maxCount: 3 })
  expect(service.maxCount).toBe(3)
  expect(() => service.show({ message: 'Unbound' })).toThrow(
    'MessageService requires a mounted MessageServiceBridge inside TsukiProvider.',
  )

  const store: RegistryStore = {}
  const afterClose = jest.fn()
  const afterOpen = jest.fn()
  await render(
    <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
      <MessageServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  let first!: MessageHandle
  let second!: MessageHandle
  let third!: MessageHandle
  await act(async () => {
    first = service.show({ message: 'First', testID: 'first', duration: 0, afterOpen })
    second = service.info({ message: 'Second', testID: 'second', duration: 0, afterClose })
    third = service.success({ message: 'Third', testID: 'third', duration: 0 })
  })
  expect(screen.getByText('First')).toBeTruthy()
  expect(screen.getByText('Second')).toBeTruthy()
  expect(screen.getByText('Third')).toBeTruthy()
  expect(afterOpen).toHaveBeenCalledTimes(1)
  expect(StyleSheet.flatten(screen.getByTestId('message-stack').props.style)).toMatchObject({
    alignItems: 'center',
    flexDirection: 'column',
    gap: 8,
    paddingTop: 52,
  })
  expect(
    screen
      .getByTestId('message-stack')
      .children.map((child) => (typeof child === 'string' ? child : child.props.testID)),
  ).toEqual(['first-stack-item', 'second-stack-item', 'third-stack-item'])

  await act(async () => first.update({ message: 'Updated', type: 'success' }))
  expect(screen.queryByText('First')).toBeNull()
  expect(screen.getByText('Updated')).toBeTruthy()
  expect(screen.getByText('Second')).toBeTruthy()
  expect(screen.getByText('Third')).toBeTruthy()

  await act(async () => second.close())
  expect(screen.queryByText('Second')).toBeNull()
  expect(screen.getByText('Updated')).toBeTruthy()
  expect(screen.getByText('Third')).toBeTruthy()
  expect(afterClose).toHaveBeenCalledTimes(1)

  const shortcuts = [
    { message: 'Info', show: () => service.info({ message: 'Info', duration: 0 }) },
    { message: 'Success', show: () => service.success({ message: 'Success', duration: 0 }) },
    { message: 'Warning', show: () => service.warning({ message: 'Warning', duration: 0 }) },
    { message: 'Error', show: () => service.error({ message: 'Error', duration: 0 }) },
    { message: 'Loading', show: () => service.loading({ message: 'Loading', duration: 0 }) },
  ]

  for (const shortcut of shortcuts) {
    let handle!: MessageHandle
    await act(async () => (handle = shortcut.show()))
    expect(screen.getByText(shortcut.message)).toBeTruthy()
    await act(async () => handle.close())
    expect(screen.queryByText(shortcut.message)).toBeNull()
  }

  await act(async () => {
    first = service.loading({ message: 'Clear me', duration: 0 })
    third = service.info({ message: 'Also clear me', duration: 0 })
  })
  expect(screen.getByText('Clear me')).toBeTruthy()
  expect(screen.getByText('Also clear me')).toBeTruthy()
  await act(async () => service.clear())
  const exiting = requireRegistry(store).getSnapshot()[0]
  expect(exiting.visible).toBe(false)
  await act(async () => {
    requireRegistry(store).completeExit(exiting.id, exiting.generation)
  })
  expect(screen.queryByText('Clear me')).toBeNull()
  expect(screen.queryByText('Also clear me')).toBeNull()
  await act(async () => {
    first = service.info({ message: 'After clear', duration: 0 })
  })
  expect(screen.getByText('After clear')).toBeTruthy()
  expect(requireRegistry(store).getSnapshot()[0].visible).toBe(true)
  await act(async () => {
    first.close()
    third.close()
  })
})

it('drops the oldest active message when maxCount is exceeded', async () => {
  const service = createMessageService({ maxCount: 2 })
  await render(
    <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
      <MessageServiceBridge service={service} />
    </TsukiProvider>,
  )

  await act(async () => {
    service.show({ message: 'Oldest', duration: 0 })
    service.show({ message: 'Middle', duration: 0 })
    service.show({ message: 'Newest', duration: 0 })
  })

  expect(screen.queryByText('Oldest')).toBeNull()
  expect(screen.getByText('Middle')).toBeTruthy()
  expect(screen.getByText('Newest')).toBeTruthy()
  expect(screen.getByTestId('message-stack').children).toHaveLength(2)
})

it('keeps duration zero Message requests open until the handle closes them', async () => {
  jest.useFakeTimers()
  const service = createMessageService()
  expect(service.maxCount).toBe(5)
  const store: RegistryStore = {}
  await render(
    <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
      <MessageServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  let handle!: MessageHandle
  await act(async () => {
    handle = service.info({ message: 'Persistent', duration: 0 })
  })
  await act(async () => {
    jest.advanceTimersByTime(10000)
  })
  expect(requireRegistry(store).getSnapshot()[0].visible).toBe(true)
  await act(async () => handle.close())
  expect(requireRegistry(store).getSnapshot()[0].visible).toBe(false)
})

it('auto-closes an imperative Message from the UI-thread timer before JS timers advance', async () => {
  jest.useFakeTimers()
  const uiTimerCallbacks = mockUiTimerCallbacks()
  const service = createMessageService()
  const store: RegistryStore = {}
  const afterClose = jest.fn()
  await render(
    <TsukiProvider theme={{ motion: { reducedMotion: 'never' } }}>
      <MessageServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  await act(async () => {
    service.info({ message: 'UI timer', duration: 50, afterClose })
  })
  expect(uiTimerCallbacks).toHaveLength(1)
  expect(requireRegistry(store).getSnapshot()[0].visible).toBe(true)

  await act(async () => uiTimerCallbacks[0](true))

  expect(screen.queryByText('UI timer')).toBeNull()
  expect(afterClose).toHaveBeenCalledTimes(1)
})

it('keeps reduced-motion Message auto-close on the JavaScript timer fallback', async () => {
  jest.useFakeTimers()
  const uiTimerCallbacks = mockUiTimerCallbacks()
  const service = createMessageService()
  const store: RegistryStore = {}
  const afterClose = jest.fn()
  await render(
    <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
      <MessageServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  await act(async () => {
    service.info({ message: 'Fallback timer', duration: 50, afterClose })
  })
  expect(uiTimerCallbacks).toHaveLength(0)

  await act(async () => {
    jest.advanceTimersByTime(50)
  })

  expect(screen.queryByText('Fallback timer')).toBeNull()
  expect(afterClose).toHaveBeenCalledTimes(1)
})

it('ignores a fallback callback after the UI-thread timer already closed the Message', async () => {
  jest.useFakeTimers()
  const uiTimerCallbacks = mockUiTimerCallbacks()
  const fallbackSpy = jest.spyOn(global, 'setTimeout')
  const service = createMessageService()
  const afterClose = jest.fn()
  await render(
    <TsukiProvider theme={{ motion: { reducedMotion: 'never' } }}>
      <MessageServiceBridge service={service} />
    </TsukiProvider>,
  )

  await act(async () => {
    service.info({ message: 'One close', duration: 50, afterClose })
  })
  const fallbackCallback = fallbackSpy.mock.calls.find(([, delay]) => delay === 50)?.[0]
  expect(fallbackCallback).toEqual(expect.any(Function))

  await act(async () => uiTimerCallbacks[0](true))
  await act(async () => (fallbackCallback as () => void)())

  expect(afterClose).toHaveBeenCalledTimes(1)
})

it('resets the UI-thread timer when an imperative Message duration is updated', async () => {
  jest.useFakeTimers()
  const uiTimerCallbacks = mockUiTimerCallbacks()
  const service = createMessageService()
  const afterClose = jest.fn()
  await render(
    <TsukiProvider theme={{ motion: { reducedMotion: 'never' } }}>
      <MessageServiceBridge service={service} />
    </TsukiProvider>,
  )

  let handle!: MessageHandle
  await act(async () => {
    handle = service.info({ message: 'Before update', duration: 50, afterClose })
  })
  await act(async () => handle.update({ message: 'After update', duration: 100 }))
  expect(uiTimerCallbacks).toHaveLength(2)

  await act(async () => uiTimerCallbacks[0](true))
  expect(screen.getByText('After update')).toBeTruthy()
  expect(afterClose).not.toHaveBeenCalled()

  await act(async () => uiTimerCallbacks[1](true))
  expect(screen.queryByText('After update')).toBeNull()
  expect(afterClose).toHaveBeenCalledTimes(1)
})

it('cancels the pending Message timer when an imperative Message closes manually', async () => {
  jest.useFakeTimers()
  const uiTimerCallbacks = mockUiTimerCallbacks()
  const service = createMessageService()
  const afterClose = jest.fn()
  await render(
    <TsukiProvider theme={{ motion: { reducedMotion: 'never' } }}>
      <MessageServiceBridge service={service} />
    </TsukiProvider>,
  )

  let handle!: MessageHandle
  await act(async () => {
    handle = service.info({ message: 'Manual close', duration: 50, afterClose })
  })
  await act(async () => handle.close())

  await act(async () => uiTimerCallbacks[0](true))
  await act(async () => {
    jest.advanceTimersByTime(50)
  })

  expect(afterClose).toHaveBeenCalledTimes(1)
  expect(screen.queryByText('Manual close')).toBeNull()
})

it('cancels a scheduled UI-thread timer and fallback when its Message unmounts', async () => {
  jest.useFakeTimers()
  const uiTimerCallbacks = mockUiTimerCallbacks()
  const cancelAnimation = jest.spyOn(Reanimated, 'cancelAnimation')
  const setTimeoutSpy = jest.spyOn(global, 'setTimeout')
  const clearTimeoutSpy = jest.spyOn(global, 'clearTimeout')
  const onVisibleChange = jest.fn()
  const view = await render(
    <TsukiProvider theme={{ motion: { reducedMotion: 'never' } }}>
      <Message
        defaultVisible
        duration={50}
        message="Unmount timer"
        onVisibleChange={onVisibleChange}
      />
    </TsukiProvider>,
  )
  expect(uiTimerCallbacks).toHaveLength(1)
  const fallbackHandles = setTimeoutSpy.mock.results
    .filter((_, index) => setTimeoutSpy.mock.calls[index][1] === 50)
    .map(({ value }) => value)
  expect(fallbackHandles.length).toBeGreaterThan(0)

  await act(async () => view.unmount())
  expect(cancelAnimation).toHaveBeenCalled()
  expect(clearTimeoutSpy.mock.calls.some(([handle]) => fallbackHandles.includes(handle))).toBe(true)
  await act(async () => uiTimerCallbacks[0](true))

  expect(onVisibleChange).not.toHaveBeenCalled()
})

it('finishes and closes an imperative Message when its exit callback never arrives', async () => {
  jest.useFakeTimers()
  const service = createMessageService()
  const store: RegistryStore = {}
  const afterClose = jest.fn()
  const animateTo = jest.fn()
  const value = { get: () => 1 } as ReturnType<typeof MotionValue.useMotionValue>['value']
  jest.spyOn(MotionValue, 'useMotionValue').mockReturnValue({
    value,
    animateTo,
    decay: jest.fn(),
    cancel: jest.fn(),
  })

  await render(
    <TsukiProvider theme={{ components: { Message: { animationDuration: 20 } } }}>
      <MessageServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  await act(async () => {
    service.info({ message: 'Wait for fallback', duration: 50, afterClose })
  })
  expect(screen.getByText('Wait for fallback')).toBeTruthy()
  expect(animateTo).toHaveBeenNthCalledWith(1, 1, { duration: 20 }, expect.any(Function))

  await act(async () => {
    jest.advanceTimersByTime(50)
  })
  expect(animateTo).toHaveBeenNthCalledWith(2, 0, { duration: 16 }, expect.any(Function))
  expect(screen.getByText('Wait for fallback')).toBeTruthy()
  expect(requireRegistry(store).getSnapshot()[0].visible).toBe(true)

  await act(async () => {
    jest.advanceTimersByTime(115)
  })
  expect(screen.getByText('Wait for fallback')).toBeTruthy()

  await act(async () => {
    jest.advanceTimersByTime(1)
  })
  expect(screen.queryByText('Wait for fallback')).toBeNull()
  expect(afterClose).toHaveBeenCalledTimes(1)
  expect(requireRegistry(store).getSnapshot()[0].visible).toBe(false)

  await act(async () => {
    jest.advanceTimersByTime(1000)
  })
  expect(afterClose).toHaveBeenCalledTimes(1)
})

function RegistryCapture({ store }: { store: RegistryStore }) {
  store.registry = useOverlayRuntime().registry
  return null
}

function requireRegistry(store: RegistryStore) {
  if (!store.registry) throw new Error('The test did not capture a Root OverlayRegistry.')
  return store.registry
}

interface RegistryStore {
  registry?: OverlayRegistry
}
