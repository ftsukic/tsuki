/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { StrictMode, createRef } from 'react'
import type { ComponentRef, ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Gesture } from 'react-native-gesture-handler'
import * as Reanimated from 'react-native-reanimated'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import {
  ConfigProvider,
  Notify,
  NotifyServiceBridge,
  TsukiProvider,
  createNotifyService,
  serializeTheme,
  useNotify,
  useTsukiTheme,
} from '..'
import type { NotifyController, NotifyHandle, NotifyType } from '..'
import { useOverlayRuntime } from '../overlay/use-overlay-runtime'
import type { OverlayRegistry } from '../overlay/types'
import type { PanGestureInstance } from '../gesture/types'

jest.mock('../overlay/transition', () => {
  const React = jest.requireActual('react')
  return {
    OverlayEntryTransition: ({ entry }: { entry: { content: ReactNode; mask?: ReactNode } }) =>
      React.createElement(React.Fragment, null, entry.mask, entry.content),
  }
})

jest.mock('react-native-gesture-handler', () => {
  const React = jest.requireActual('react')
  const ReactNative = jest.requireActual('react-native')
  const actual = jest.requireActual('react-native-gesture-handler')
  return {
    ...actual,
    GestureDetector: ({ children }: { children: ReactNode }) =>
      React.createElement(ReactNative.View, null, children),
  }
})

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
    translationX: 0,
    translationY: 0,
    velocityX: 0,
    velocityY: 0,
    ...values,
  } as Parameters<NonNullable<PanGestureInstance['handlers']['onStart']>>[0]
}

function flatten(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
}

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

function RegistryCapture({ store }: { store: RegistryStore }) {
  store.registry = useOverlayRuntime().registry
  return null
}

function requireRegistry(store: RegistryStore) {
  if (!store.registry) throw new Error('The test did not capture a Root OverlayRegistry.')
  return store.registry
}

function NotifyHookConsumer({ onNotify }: { onNotify: (value: NotifyController) => void }) {
  const notify = useNotify()
  onNotify(notify)
  return (
    <Pressable
      testID="show-hook-notify"
      onPress={() => {
        notify.success({ message: 'Hook notify', duration: 0 })
      }}
    >
      <Text>Show</Text>
    </Pressable>
  )
}

interface RegistryStore {
  registry?: OverlayRegistry
}

describe('Notify', () => {
  it('renders non-modal top notification accessibility, pointer events, and default warning-free layout', async () => {
    const store: RegistryStore = {}
    const ref = createRef<ComponentRef<typeof View>>()
    await render(
      <TsukiProvider scheme="light">
        <RegistryCapture store={store} />
        <Notify ref={ref} defaultVisible duration={0} message="Saved" testID="notify" />
      </TsukiProvider>,
    )

    const bar = screen.getByTestId('notify')
    expect(bar.props).toMatchObject({
      accessibilityRole: 'alert',
      accessibilityLiveRegion: 'polite',
    })
    expect(flatten(bar.props.style)).toMatchObject({
      width: '100%',
      backgroundColor: '#165DFF',
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 10,
    })
    expect(flatten(screen.getByText('Saved').props.style)).toMatchObject({
      color: '#ffffff',
      fontSize: 14,
      lineHeight: 20,
    })
    expect(screen.getByTestId('notify-root').props.pointerEvents).toBe('box-none')
    expect(ref.current).not.toBeNull()
    expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({
      accessibility: { mode: 'non-modal' },
      backBehavior: 'passthrough',
      mask: undefined,
      visible: true,
    })

    await cleanup()
    const hiddenStore: RegistryStore = {}
    await render(
      <TsukiProvider scheme="light">
        <RegistryCapture store={hiddenStore} />
        <Notify message="Hidden" testID="hidden" />
      </TsukiProvider>,
    )
    expect(screen.queryByText('Hidden')).toBeNull()
    expect(requireRegistry(hiddenStore).getSnapshot()).toHaveLength(0)
  })

  it('supports controlled visibility, automatic close, and duration zero or non-finite opt out', async () => {
    jest.useFakeTimers()
    const store: RegistryStore = {}
    const onVisibleChange = jest.fn()
    const afterClose = jest.fn()
    const view = await render(
      <TsukiProvider scheme="light">
        <RegistryCapture store={store} />
        <Notify
          visible
          duration={100}
          message="Controlled"
          onVisibleChange={onVisibleChange}
          afterClose={afterClose}
          testID="notify"
        />
      </TsukiProvider>,
    )

    await act(async () => {
      jest.advanceTimersByTime(100)
    })
    expect(onVisibleChange).toHaveBeenCalledWith(false)
    expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: true })
    expect(afterClose).not.toHaveBeenCalled()
    await view.unmount()

    const autoStore: RegistryStore = {}
    const autoChange = jest.fn()
    await render(
      <TsukiProvider scheme="light">
        <RegistryCapture store={autoStore} />
        <Notify
          defaultVisible
          duration={100}
          message="Auto close"
          onVisibleChange={autoChange}
          testID="auto"
        />
      </TsukiProvider>,
    )
    await act(async () => {
      jest.advanceTimersByTime(100)
    })
    expect(autoChange).toHaveBeenCalledWith(false)
    const exiting = requireRegistry(autoStore).getSnapshot()[0]
    expect(exiting).toMatchObject({ visible: false, phase: 'exiting' })
    await act(async () => {
      expect(requireRegistry(autoStore).completeExit(exiting.id, exiting.generation)).toBe(true)
    })
    expect(screen.queryByTestId('auto')).toBeNull()

    await cleanup()
    const persistentChange = jest.fn()
    const persistentStore: RegistryStore = {}
    await render(
      <TsukiProvider scheme="light">
        <RegistryCapture store={persistentStore} />
        <Notify
          defaultVisible
          duration={0}
          message="Persistent"
          onVisibleChange={persistentChange}
          testID="persistent"
        />
      </TsukiProvider>,
    )
    await act(async () => {
      jest.advanceTimersByTime(10_000)
    })
    expect(persistentChange).not.toHaveBeenCalled()
    expect(requireRegistry(persistentStore).getSnapshot()[0]).toMatchObject({ visible: true })
  })

  it('restarts the duration timer when content updates', async () => {
    jest.useFakeTimers()
    const onVisibleChange = jest.fn()
    const tree = (message: string) => (
      <TsukiProvider scheme="light">
        <Notify visible duration={1000} message={message} onVisibleChange={onVisibleChange} />
      </TsukiProvider>
    )
    const view = await render(tree('First'))

    await act(async () => {
      jest.advanceTimersByTime(600)
    })
    await view.rerender(tree('Second'))
    await act(async () => {
      jest.advanceTimersByTime(600)
    })
    expect(onVisibleChange).not.toHaveBeenCalled()
    await act(async () => {
      jest.advanceTimersByTime(400)
    })
    expect(onVisibleChange).toHaveBeenCalledTimes(1)
    expect(onVisibleChange).toHaveBeenCalledWith(false)
    await view.unmount()

    const nonFinite = jest.fn()
    await render(
      <TsukiProvider scheme="light">
        <Notify
          defaultVisible
          duration={Number.NaN}
          message="Non-finite"
          onVisibleChange={nonFinite}
        />
      </TsukiProvider>,
    )
    await act(async () => {
      jest.advanceTimersByTime(10_000)
    })
    expect(nonFinite).not.toHaveBeenCalled()
  })

  it('maps semantic types and supports explicit color and backgroundColor overrides', async () => {
    const cases: Array<[NotifyType, string]> = [
      ['primary', '#165DFF'],
      ['success', '#00B42A'],
      ['warning', '#FF7D00'],
      ['danger', '#F53F3F'],
    ]
    for (const [type, background] of cases) {
      const view = await render(
        <TsukiProvider scheme="light">
          <Notify
            defaultVisible
            duration={0}
            type={type}
            message={`${type} message`}
            testID="notify"
          />
        </TsukiProvider>,
      )
      expect(flatten(screen.getByTestId('notify').props.style).backgroundColor).toBe(background)
      expect(flatten(screen.getByText(`${type} message`).props.style).color).toBe('#ffffff')
      await view.unmount()
    }

    await render(
      <TsukiProvider scheme="light">
        <ConfigProvider theme={{ semantic: { colorPrimary: '#123456' } }}>
          <Notify
            defaultVisible
            duration={0}
            type="primary"
            color="#111111"
            backgroundColor="#EEEEEE"
            message="Override"
            testID="override"
          />
        </ConfigProvider>
      </TsukiProvider>,
    )
    expect(flatten(screen.getByTestId('override').props.style).backgroundColor).toBe('#EEEEEE')
    expect(flatten(screen.getByText('Override').props.style).color).toBe('#111111')
  })

  it('supports compound children, scalar arrays, safe area insets, and root/content/text slots', async () => {
    const view = await render(
      <SafeAreaInsetsContext.Provider value={{ top: 44, bottom: 34, left: 0, right: 0 }}>
        <TsukiProvider scheme="light">
          <Notify
            defaultVisible
            duration={0}
            message="Ignored message"
            testID="notify"
            className="mx-2"
            classNames={{ root: 'p-2', content: 'px-1', text: 'font-semibold' }}
            styles={{
              root: { margin: 4 },
              content: { paddingVertical: 3 },
              text: { color: 'purple', fontSize: 22 },
            }}
            style={{ margin: 8 }}
          >
            <View testID="custom-card">
              <Text>Custom content</Text>
            </View>
          </Notify>
        </TsukiProvider>
      </SafeAreaInsetsContext.Provider>,
    )
    expect(screen.queryByText('Ignored message')).toBeNull()
    expect(screen.getByTestId('custom-card')).toBeTruthy()
    const root = screen.getByTestId('notify')
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('p-2')
    expect(flatten(root.props.style)).toMatchObject({
      margin: 8,
      paddingTop: 54,
      paddingBottom: 10,
    })

    await view.rerender(
      <TsukiProvider scheme="light">
        <Notify
          defaultVisible
          duration={0}
          safeAreaInsetTop={false}
          message="No inset"
          styles={{ text: { color: 'purple', fontSize: 22 } }}
          testID="notify"
        />
      </TsukiProvider>,
    )
    expect(flatten(screen.getByTestId('notify').props.style).paddingTop).toBe(10)
    expect(flatten(screen.getByText('No inset').props.style)).toMatchObject({
      color: 'purple',
      fontSize: 22,
    })
  })

  it('supports clickable bars, closeOnPress, and close requests without conflicting with swipe gestures', async () => {
    const store: RegistryStore = {}
    const onPress = jest.fn()
    const view = await render(
      <TsukiProvider scheme="light">
        <RegistryCapture store={store} />
        <Notify defaultVisible duration={0} message="Press me" onPress={onPress} testID="notify" />
      </TsukiProvider>,
    )
    const button = screen.getByRole('button', { name: 'Press me' })
    expect(button.props.accessibilityRole).toBe('button')
    await fireEvent.press(button)
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(requireRegistry(store).getSnapshot()[0].visible).toBe(true)

    const closePress = jest.fn()
    const closeStore: RegistryStore = {}
    await view.rerender(
      <TsukiProvider scheme="light">
        <RegistryCapture store={closeStore} />
        <Notify
          defaultVisible
          duration={0}
          message="Close on press"
          closeOnPress
          onPress={closePress}
          testID="close-notify"
        />
      </TsukiProvider>,
    )
    await fireEvent.press(screen.getByRole('button', { name: 'Close on press' }))
    expect(closePress).toHaveBeenCalledTimes(1)
    expect(requireRegistry(closeStore).getSnapshot()[0]).toMatchObject({ visible: false })
  })

  it('closes on upward swipe threshold or velocity, settles otherwise, and can be disabled', async () => {
    const spring = Reanimated.withSpring as jest.Mock
    spring.mockClear()
    const store: RegistryStore = {}
    const onVisibleChange = jest.fn()
    const view = await render(
      <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
        <RegistryCapture store={store} />
        <Notify
          defaultVisible
          duration={0}
          message="Swipe me"
          onVisibleChange={onVisibleChange}
          testID="notify"
        />
      </TsukiProvider>,
    )
    const pan = getPan()
    await act(async () => {
      pan.handlers.onStart?.(gestureEvent())
      pan.handlers.onUpdate?.(gestureEvent({ translationY: -30 }))
      pan.handlers.onEnd?.(gestureEvent({ translationY: -30 }), true)
      await Promise.resolve()
    })
    expect(onVisibleChange).toHaveBeenCalledWith(false)
    expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: false })
    expect(spring).not.toHaveBeenCalled()

    await view.unmount()
    const settleChange = jest.fn()
    const utils = await render(
      <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
        <Notify
          defaultVisible
          duration={0}
          message="Settle"
          onVisibleChange={settleChange}
          testID="settle"
        />
      </TsukiProvider>,
    )
    const settlePan = getPan()
    await act(async () => {
      settlePan.handlers.onStart?.(gestureEvent())
      settlePan.handlers.onUpdate?.(gestureEvent({ translationY: 40 }))
      settlePan.handlers.onUpdate?.(gestureEvent({ translationY: -12 }))
      settlePan.handlers.onEnd?.(gestureEvent({ translationY: -12, velocityY: -50 }), true)
      await Promise.resolve()
    })
    expect(settleChange).not.toHaveBeenCalled()
    await utils.unmount()

    const velocityChange = jest.fn()
    const { unmount: unmountVelocity } = await render(
      <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
        <Notify
          defaultVisible
          duration={0}
          message="Fast swipe"
          onVisibleChange={velocityChange}
          testID="fast"
        />
      </TsukiProvider>,
    )
    const velocityPan = getPan()
    await act(async () => {
      velocityPan.handlers.onStart?.(gestureEvent())
      velocityPan.handlers.onEnd?.(gestureEvent({ velocityY: -900 }), true)
      await Promise.resolve()
    })
    expect(velocityChange).toHaveBeenCalledWith(false)
    await unmountVelocity()

    const disabledChange = jest.fn()
    const { unmount: unmountDisabled } = await render(
      <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
        <Notify
          defaultVisible
          duration={0}
          swipeToClose={false}
          message="No swipe"
          onVisibleChange={disabledChange}
        />
      </TsukiProvider>,
    )
    const disabledPan = getPan()
    await act(async () => {
      disabledPan.handlers.onStart?.(gestureEvent())
      disabledPan.handlers.onUpdate?.(gestureEvent({ translationY: -40 }))
      disabledPan.handlers.onEnd?.(gestureEvent({ translationY: -40 }), true)
      await Promise.resolve()
    })
    expect(disabledChange).not.toHaveBeenCalled()
    await unmountDisabled()
  })

  it('supports NotifyServiceBridge createNotifyService show/update/close/clear operations', async () => {
    const service = createNotifyService()
    expect(() => service.show({ message: 'Unbound' })).toThrow(
      'NotifyService requires a mounted NotifyServiceBridge inside TsukiProvider.',
    )
    const store: RegistryStore = {}
    const afterOpen = jest.fn()
    const afterClose = jest.fn()
    await render(
      <TsukiProvider scheme="light">
        <NotifyServiceBridge service={service} />
        <RegistryCapture store={store} />
      </TsukiProvider>,
    )

    let handle!: NotifyHandle
    await act(async () => {
      handle = service.show({
        message: 'Uploading',
        type: 'primary',
        duration: 0,
        afterOpen,
        afterClose,
      })
    })
    expect(screen.getByText('Uploading')).toBeTruthy()
    expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({
      accessibility: { mode: 'non-modal' },
      backBehavior: 'passthrough',
      mask: undefined,
    })
    const entered = requireRegistry(store).getSnapshot()[0]
    await act(async () => {
      expect(requireRegistry(store).completeEnter(entered.id, entered.generation)).toBe(true)
    })
    expect(afterOpen).toHaveBeenCalledTimes(1)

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
      service.warning({ message: 'Warning service', duration: 0 })
    })
    expect(screen.getByText('Warning service')).toBeTruthy()
    await act(async () => service.clear())
    expect(
      requireRegistry(store)
        .getSnapshot()
        .every((entry) => !entry.visible),
    ).toBe(true)
  })

  it('resets the service auto-close timer when handle.update changes content', async () => {
    jest.useFakeTimers()
    const service = createNotifyService()
    const store: RegistryStore = {}
    await render(
      <TsukiProvider scheme="light">
        <NotifyServiceBridge service={service} />
        <RegistryCapture store={store} />
      </TsukiProvider>,
    )
    let handle!: NotifyHandle
    await act(async () => {
      handle = service.show({ message: 'First service message', duration: 1000 })
    })
    await act(async () => {
      jest.advanceTimersByTime(600)
    })
    await act(async () => handle.update({ message: 'Updated service message' }))
    expect(screen.getByText('Updated service message')).toBeTruthy()
    await act(async () => {
      jest.advanceTimersByTime(600)
    })
    expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: true })
    await act(async () => {
      jest.advanceTimersByTime(400)
    })
    expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: false })
  })

  it('supports useNotify in-tree, typed shortcuts, StrictMode Bridge replay, and timer reset on update', async () => {
    jest.useFakeTimers()
    const service = createNotifyService()
    let notify!: NotifyController
    const onVisibleChange = jest.fn()

    await render(
      <StrictMode>
        <TsukiProvider scheme="light">
          <NotifyServiceBridge service={service} />
          <NotifyHookConsumer onNotify={(controller) => (notify = controller)} />
        </TsukiProvider>
      </StrictMode>,
    )
    expect(typeof notify.primary).toBe('function')
    expect(typeof notify.warning).toBe('function')
    expect(typeof notify.danger).toBe('function')
    expect(typeof notify.clear).toBe('function')
    await fireEvent.press(screen.getByTestId('show-hook-notify'))
    expect(screen.getByText('Hook notify')).toBeTruthy()
    await act(async () => {
      service.warning({ message: 'Bridge replay', duration: 0 })
    })
    expect(screen.getByText('Bridge replay')).toBeTruthy()
    await act(async () => {
      notify.clear()
      service.clear()
    })
    await cleanup()

    const store: RegistryStore = {}
    await render(
      <TsukiProvider scheme="light">
        <NotifyServiceBridge service={service} />
        <RegistryCapture store={store} />
        <Notify
          defaultVisible
          duration={1000}
          message="Timer content"
          onVisibleChange={onVisibleChange}
        />
      </TsukiProvider>,
    )
    await act(async () => {
      jest.advanceTimersByTime(600)
    })
    await act(async () => {
      service.primary({ message: 'Reset via update', duration: 0 })
    })
    expect(screen.getByText('Reset via update')).toBeTruthy()
    await act(async () => {
      jest.advanceTimersByTime(600)
    })
    expect(
      requireRegistry(store)
        .getSnapshot()
        .some((entry) => entry.visible),
    ).toBe(true)
  })

  it('applies theme tokens, font scaling, serialization, and explicit slot overrides', async () => {
    let resolved: ReturnType<typeof useTsukiTheme> | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    await render(
      <TsukiProvider scheme="dark" theme={{ typography: { fontScale: 1.5 } }}>
        <ConfigProvider
          theme={{
            components: { Notify: { paddingHorizontal: 20, duration: 4000 } },
          }}
        >
          <Probe />
          <Notify defaultVisible duration={0} message="Themed notify" testID="themed" />
        </ConfigProvider>
      </TsukiProvider>,
    )
    expect(resolved?.components.Notify).toMatchObject({
      paddingHorizontal: 20,
      paddingVertical: 10,
      fontSize: 21,
      lineHeight: 30,
      duration: 4000,
      animationDuration: 220,
    })
    expect(serializeTheme(resolved!)).toMatchObject({
      '--tsuki-notify-padding-horizontal': '20px',
      '--tsuki-notify-padding-vertical': '10px',
      '--tsuki-notify-font-size': '21px',
      '--tsuki-notify-line-height': '30px',
      '--tsuki-notify-duration': '4000ms',
      '--tsuki-notify-animation-duration': '220ms',
    })
    expect(flatten(screen.getByTestId('themed').props.style)).toMatchObject({
      paddingHorizontal: 20,
      backgroundColor: '#3C7EFF',
    })
    expect(flatten(screen.getByText('Themed notify').props.style)).toMatchObject({
      fontSize: 21,
      lineHeight: 30,
      color: '#ffffff',
    })
  })
})
