/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { StrictMode } from 'react'
import type { ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { Pressable, StyleSheet, Text } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { Toast, ToastServiceBridge, TsukiProvider, createToastService, useToast } from '..'
import type { ToastHandle } from '..'
import { useOverlayRuntime } from '../overlay/use-overlay-runtime'
import type { OverlayRegistry } from '../overlay/types'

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

it('renders status and loading Toasts as non-modal accessible announcements', async () => {
  const store: RegistryStore = {}
  await render(
    <TsukiProvider scheme="light">
      <RegistryCapture store={store} />
      <Toast defaultVisible type="success" message="Saved" overlay testID="saved-toast" />
    </TsukiProvider>,
  )

  expect(screen.getByTestId('saved-toast')).toMatchObject({
    props: {
      accessibilityRole: 'alert',
      accessibilityLiveRegion: 'polite',
    },
  })
  expect(screen.getByText('Saved')).toBeTruthy()
  expect(screen.getByTestId('saved-toast-mask', { includeHiddenElements: true })).toBeTruthy()
  expect(requireRegistry(store).getSnapshot()[0].accessibility.mode).toBe('non-modal')

  await cleanup()
  await render(
    <TsukiProvider scheme="light">
      <Toast defaultVisible type="loading" message="Syncing" testID="loading-toast" />
    </TsukiProvider>,
  )
  expect(screen.getByTestId('loading-toast').props).toMatchObject({
    accessibilityRole: 'progressbar',
    accessibilityState: { busy: true },
  })
})

it('requests controlled visibility changes and automatically closes after duration', async () => {
  jest.useFakeTimers()
  const store: RegistryStore = {}
  const onVisibleChange = jest.fn()
  await render(
    <TsukiProvider scheme="light">
      <RegistryCapture store={store} />
      <Toast visible onVisibleChange={onVisibleChange} duration={100} message="Saved" />
    </TsukiProvider>,
  )

  await act(async () => {
    jest.advanceTimersByTime(100)
  })
  expect(onVisibleChange).toHaveBeenCalledWith(false)
  expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({
    visible: true,
    phase: 'entering',
  })
})

it('closes on a dismissible mask and makes a forbidClick mask intercept taps', async () => {
  const store: RegistryStore = {}
  await render(
    <TsukiProvider scheme="light">
      <RegistryCapture store={store} />
      <Toast
        defaultVisible
        overlay
        closeOnPressOverlay
        forbidClick
        message="Tap outside"
        testID="mask-toast"
      />
    </TsukiProvider>,
  )

  const mask = screen.getByTestId('mask-toast-mask', { includeHiddenElements: true })
  expect(mask.props.pointerEvents).toBe('auto')
  await fireEvent.press(mask)
  expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({
    visible: false,
    phase: 'exiting',
  })
})

it('supports one active service Toast, handle updates, Back, and programmatic close', async () => {
  const service = createToastService()
  expect(() => service.show({ message: 'Unbound' })).toThrow(
    'ToastService requires a mounted ToastServiceBridge inside TsukiProvider.',
  )

  const store: RegistryStore = {}
  const afterClose = jest.fn()
  await render(
    <TsukiProvider scheme="light">
      <ToastServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  let handle!: ToastHandle
  await act(async () => {
    handle = service.show({ message: 'Uploading', type: 'loading', afterClose })
  })
  expect(screen.getByText('Uploading')).toBeTruthy()
  await act(async () => handle.update({ message: 'Done', type: 'success', duration: 0 }))
  expect(screen.queryByText('Uploading')).toBeNull()
  expect(screen.getByText('Done')).toBeTruthy()

  await act(async () => handle.close())
  const exiting = requireRegistry(store).getSnapshot()[0]
  expect(exiting.phase).toBe('exiting')
  await act(async () => {
    expect(requireRegistry(store).completeExit(exiting.id, exiting.generation)).toBe(true)
  })
  expect(afterClose).toHaveBeenCalledTimes(1)

  await act(async () => {
    service.loading({ message: 'Blocking', forbidClick: true })
  })
  await act(async () => {
    expect(requireRegistry(store).dispatchBack()).toBe(true)
  })
  expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: false })
  service.clear()
})

it('supports useToast directly in a Root and survives StrictMode bridge replay', async () => {
  const service = createToastService()

  function HookConsumer() {
    const toast = useToast()
    return (
      <Pressable testID="show-hook-toast" onPress={() => toast.success({ message: 'Hook toast' })}>
        <Text>Show</Text>
      </Pressable>
    )
  }

  await render(
    <StrictMode>
      <TsukiProvider scheme="light">
        <ToastServiceBridge service={service} />
        <HookConsumer />
      </TsukiProvider>
    </StrictMode>,
  )
  await fireEvent.press(screen.getByTestId('show-hook-toast'))
  expect(screen.getByText('Hook toast')).toBeTruthy()
  await act(async () => service.show({ message: 'Bridge replay' }))
  expect(screen.getByText('Bridge replay')).toBeTruthy()
})

it('omits mask entry when overlay and forbidClick are false and offsets top/bottom positions by safe area', async () => {
  const store: RegistryStore = {}
  await render(
    <SafeAreaInsetsContext.Provider value={{ top: 44, bottom: 34, left: 0, right: 0 }}>
      <TsukiProvider scheme="light">
        <RegistryCapture store={store} />
        <Toast defaultVisible position="top" message="Top notice" testID="top-toast" />
      </TsukiProvider>
    </SafeAreaInsetsContext.Provider>,
  )

  expect(requireRegistry(store).getSnapshot()[0].mask).toBeUndefined()
  expect(StyleSheet.flatten(screen.getByTestId('top-toast-root').props.style)).toMatchObject({
    paddingTop: 100,
  })

  await cleanup()
  await render(
    <SafeAreaInsetsContext.Provider value={{ top: 44, bottom: 34, left: 0, right: 0 }}>
      <TsukiProvider scheme="light">
        <Toast
          defaultVisible
          position="bottom"
          message="Bottom notice"
          styles={{ root: { paddingBottom: 120 } }}
          testID="bottom-toast"
        />
      </TsukiProvider>
    </SafeAreaInsetsContext.Provider>,
  )

  expect(StyleSheet.flatten(screen.getByTestId('bottom-toast-root').props.style)).toMatchObject({
    paddingBottom: 120,
  })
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
