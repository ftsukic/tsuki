import type { ReactNode } from 'react'
import { act, cleanup, render, screen } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { Message, MessageServiceBridge, TsukiProvider, createMessageService } from '..'
import type { MessageHandle, MessageType } from '..'
import { useOverlayRuntime } from '../overlay/use-overlay-runtime'
import type { OverlayRegistry } from '../overlay/types'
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

it('supports imperative show, type shortcuts, update, close, and clear', async () => {
  const service = createMessageService()
  expect(() => service.show({ message: 'Unbound' })).toThrow(
    'MessageService requires a mounted MessageServiceBridge inside TsukiProvider.',
  )

  const store: RegistryStore = {}
  const afterClose = jest.fn()
  await render(
    <TsukiProvider scheme="light">
      <MessageServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  let handle!: MessageHandle
  await act(async () => {
    handle = service.show({ message: 'First', duration: 0, afterClose })
  })
  expect(screen.getByText('First')).toBeTruthy()
  await act(async () => handle.update({ message: 'Updated', type: 'success' }))
  expect(screen.queryByText('First')).toBeNull()
  expect(screen.getByText('Updated')).toBeTruthy()

  await closeHandle(handle, store)
  expect(afterClose).toHaveBeenCalledTimes(1)

  const shortcuts = [
    { message: 'Info', show: () => service.info({ message: 'Info', duration: 0 }) },
    { message: 'Success', show: () => service.success({ message: 'Success', duration: 0 }) },
    { message: 'Warning', show: () => service.warning({ message: 'Warning', duration: 0 }) },
    { message: 'Error', show: () => service.error({ message: 'Error', duration: 0 }) },
    { message: 'Loading', show: () => service.loading({ message: 'Loading', duration: 0 }) },
  ]

  for (const shortcut of shortcuts) {
    await act(async () => {
      handle = shortcut.show()
    })
    expect(screen.getByText(shortcut.message)).toBeTruthy()
    await closeHandle(handle, store)
  }

  await act(async () => {
    handle = service.loading({ message: 'Clear me', duration: 0 })
  })
  expect(screen.getByText('Clear me')).toBeTruthy()
  await act(async () => service.clear())
  const exiting = requireRegistry(store).getSnapshot()[0]
  expect(exiting.visible).toBe(false)
  await act(async () => {
    requireRegistry(store).completeExit(exiting.id, exiting.generation)
  })
  expect(screen.queryByText('Clear me')).toBeNull()
})

it('keeps duration zero Message requests open until the handle closes them', async () => {
  jest.useFakeTimers()
  const service = createMessageService()
  const store: RegistryStore = {}
  await render(
    <TsukiProvider>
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

async function closeHandle(handle: MessageHandle, store: RegistryStore) {
  await act(async () => handle.close())
  const exiting = requireRegistry(store).getSnapshot()[0]
  expect(exiting.visible).toBe(false)
  await act(async () => {
    requireRegistry(store).completeExit(exiting.id, exiting.generation)
  })
}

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
