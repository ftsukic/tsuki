/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { StrictMode } from 'react'
import type { ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { Dimensions, Pressable, StyleSheet, Text } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { Icon, Toast, ToastServiceBridge, TsukiProvider, createToastService, useToast } from '..'
import type { ToastHandle } from '..'
import ExclamationOutlined from '@ant-design/icons-svg/lib/asn/ExclamationOutlined'
import { getIconDefinition } from '../icon/icon-definitions'
import { useOverlayRuntime } from '../overlay/use-overlay-runtime'
import { createToastTransition } from '../overlay/transition/presets'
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

it('uses compact text and centered square layouts, with white configurable status icons', async () => {
  await render(
    <TsukiProvider scheme="light">
      <Toast defaultVisible message="Plain message" testID="plain-toast" />
      <Toast defaultVisible type="success" message="Saved" iconSize={48} testID="success-toast" />
      <Toast defaultVisible type="fail" message="Failed" testID="fail-toast" />
      <Toast defaultVisible type="loading" message="Loading" testID="loading-toast" />
      <Toast defaultVisible type="success" testID="success-default-toast" />
      <Icon name="ExclamationOutlined" size={36} color="#FFFFFF" testID="expected-fail-icon" />
    </TsukiProvider>,
  )

  const plainClassName = String(screen.getByTestId('plain-toast').props.className)
  expect(plainClassName).toContain('min-w-[96px]')
  expect(plainClassName).toContain('max-w-[70%]')
  expect(plainClassName).toContain('px-3 py-2')
  const iconClassName = String(screen.getByTestId('success-toast').props.className)
  expect(iconClassName).toContain('w-[120px]')
  expect(iconClassName).toContain('min-h-[120px]')
  expect(iconClassName).toContain('p-4')
  expect(iconClassName).not.toContain('min-w-[120px]')
  expect(iconClassName).not.toContain('max-w-[70%]')
  expect(screen.getByTestId('fail-toast').props.className).toContain('w-[120px]')
  expect(screen.getByTestId('loading-toast').props.className).toContain('w-[120px]')
  expect(getIconDefinition('ExclamationOutlined')).toBe(ExclamationOutlined)
  expect(collectPathData(screen.getByTestId('fail-toast'))).toEqual(
    collectPathData(screen.getByTestId('expected-fail-icon')),
  )
  expect(StyleSheet.flatten(screen.getByText('Saved').props.style)).toMatchObject({
    marginTop: 8,
    lineHeight: 20,
  })
  expect(screen.getByText('Saved').props.className).toContain('text-center')

  const customSizeProps = findNodeProps(
    screen.getByTestId('success-toast'),
    (props) => Object.hasOwn(props, 'width') && Object.hasOwn(props, 'height'),
  )
  expect(customSizeProps).toMatchObject({ width: 48, height: 48, fill: '#FFFFFF' })
  const defaultSizeProps = findNodeProps(
    screen.getByTestId('fail-toast'),
    (props) => Object.hasOwn(props, 'width') && Object.hasOwn(props, 'height'),
  )
  expect(defaultSizeProps).toMatchObject({ width: 36, height: 36, fill: '#FFFFFF' })
  const iconOnlySizeProps = findNodeProps(
    screen.getByTestId('success-default-toast'),
    (props) => Object.hasOwn(props, 'width') && Object.hasOwn(props, 'height'),
  )
  expect(iconOnlySizeProps).toMatchObject({ width: 36, height: 36, fill: '#FFFFFF' })
})

it('keeps icon-only and loading-only Toasts free of message spacing', async () => {
  await render(
    <TsukiProvider scheme="light">
      <Toast defaultVisible type="success" testID="icon-only-toast" />
      <Toast defaultVisible type="loading" testID="loading-only-toast" />
      <Toast defaultVisible type="loading" message="正在加载" testID="loading-message-toast" />
    </TsukiProvider>,
  )

  expect(screen.getByTestId('icon-only-toast')).toBeTruthy()
  expect(screen.getByTestId('loading-only-toast')).toBeTruthy()
  expect(StyleSheet.flatten(screen.getByText('正在加载').props.style)).toMatchObject({
    marginTop: 8,
  })
  const iconOnly = screen.getByTestId('icon-only-toast')
  expect(iconOnly.props.className).toContain('min-h-[120px]')
  expect(iconOnly.props.className).toContain('w-[120px]')
  const iconWrapperProps = findNodeProps(iconOnly, (props) => props.className === 'items-center')
  expect(iconWrapperProps?.className).toBe('items-center')
  expect(iconWrapperProps?.className).not.toContain('mb-2')
  const loadingOnlyProps = findNodeProps(
    screen.getByTestId('loading-only-toast'),
    (props) =>
      Object.hasOwn(props, 'style') &&
      StyleSheet.flatten(props.style as StyleProp<ViewStyle>)?.padding === 4,
  )
  expect(loadingOnlyProps).toBeDefined()
})

function findNodeProps(
  node: unknown,
  predicate: (props: Record<string, unknown>) => boolean,
): Record<string, unknown> | undefined {
  if (Array.isArray(node)) {
    for (const child of node) {
      const result = findNodeProps(child, predicate)
      if (result) return result
    }
    return undefined
  }
  if (typeof node !== 'object' || node === null) return undefined

  const current = node as { props?: unknown; children?: unknown[] }
  if (typeof current.props === 'object' && current.props !== null) {
    const props = current.props as Record<string, unknown>
    if (predicate(props)) return props
  }
  return findNodeProps(current.children, predicate)
}

function collectPathData(node: unknown): string[] {
  if (Array.isArray(node)) return node.flatMap(collectPathData)
  if (typeof node !== 'object' || node === null) return []

  const current = node as { props?: unknown; children?: unknown[] }
  const props = current.props as Record<string, unknown> | undefined
  const ownPath = typeof props?.d === 'string' ? [props.d] : []
  return [...ownPath, ...collectPathData(current.children)]
}

it('uses the specified light and dark Toast defaults', () => {
  expect(getDefaultTheme('light').components.Toast).toMatchObject({
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    textColor: '#FFFFFF',
    borderRadius: 8,
    fontSize: 14,
    duration: 2000,
    animationDuration: 180,
  })
  expect(getDefaultTheme('dark').components.Toast).toMatchObject({
    backgroundColor: 'rgba(46, 48, 56, 0.92)',
    textColor: '#FFFFFF',
    borderRadius: 8,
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

it('restarts the automatic close timer when the Toast message changes', async () => {
  jest.useFakeTimers()
  const onVisibleChange = jest.fn()
  const { rerender } = await render(
    <TsukiProvider scheme="light">
      <Toast visible duration={100} message="First" onVisibleChange={onVisibleChange} />
    </TsukiProvider>,
  )

  await act(async () => {
    jest.advanceTimersByTime(60)
  })
  await rerender(
    <TsukiProvider scheme="light">
      <Toast visible duration={100} message="Second" onVisibleChange={onVisibleChange} />
    </TsukiProvider>,
  )
  await act(async () => {
    jest.advanceTimersByTime(40)
  })
  expect(onVisibleChange).not.toHaveBeenCalled()

  await act(async () => {
    jest.advanceTimersByTime(60)
  })
  expect(onVisibleChange).toHaveBeenCalledWith(false)
})

it('restarts the service Toast timer when handle.update changes the message', async () => {
  jest.useFakeTimers()
  const service = createToastService()
  const store: RegistryStore = {}
  await render(
    <TsukiProvider scheme="light">
      <ToastServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  let handle!: ToastHandle
  await act(async () => {
    handle = service.show({ message: 'First', duration: 100 })
  })
  await act(async () => {
    jest.advanceTimersByTime(60)
  })
  await act(async () => handle.update({ message: 'Second' }))

  await act(async () => {
    jest.advanceTimersByTime(40)
  })
  expect(requireRegistry(store).getSnapshot()[0].visible).toBe(true)
  expect(screen.getByText('Second')).toBeTruthy()

  await act(async () => {
    jest.advanceTimersByTime(60)
  })
  expect(requireRegistry(store).getSnapshot()[0].visible).toBe(false)
})

it('uses pure opacity transitions for Toasts at every position', () => {
  for (const position of ['top', 'middle', 'bottom'] as const) {
    expect(createToastTransition(180, position).content?.preset).toBe('fade')
  }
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
  await act(async () => {
    service.success({ message: 'Service success', iconSize: 48, testID: 'service-icon-toast' })
  })
  const serviceIconProps = findNodeProps(
    screen.getByTestId('service-icon-toast'),
    (props) => Object.hasOwn(props, 'width') && Object.hasOwn(props, 'height'),
  )
  expect(serviceIconProps).toMatchObject({ width: 48, height: 48, fill: '#FFFFFF' })
  await act(async () => service.clear())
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

it('omits mask entries and offsets top/bottom positions by 20% height with safe-area protection', async () => {
  const windowHeight = Dimensions.get('window').height
  const edgeOffset = Math.round(windowHeight * 0.2)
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
    paddingTop: Math.max(44 + 16, edgeOffset),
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

  await cleanup()
  await render(
    <SafeAreaInsetsContext.Provider value={{ top: 0, bottom: 0, left: 0, right: 0 }}>
      <TsukiProvider scheme="light">
        <Toast
          defaultVisible
          position="bottom"
          message="Bottom notice"
          testID="bottom-edge-toast"
        />
      </TsukiProvider>
    </SafeAreaInsetsContext.Provider>,
  )
  expect(
    StyleSheet.flatten(screen.getByTestId('bottom-edge-toast-root').props.style),
  ).toMatchObject({
    paddingBottom: edgeOffset,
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
