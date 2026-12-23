/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { useState } from 'react'
import type { ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { ConfigProvider, ActionSheet, TsukiProvider } from '..'
import type { ActionSheetAction, ThemeScopeKind } from '..'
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
  jest.restoreAllMocks()
})

it('renders titled actions with accessibility state and selects an enabled row', async () => {
  const store: RegistryStore = {}
  const onVisibleChange = jest.fn()
  const onSelect = jest.fn()
  const actions: ActionSheetAction[] = [
    { name: 'Edit', description: 'Change this item', onPress: onSelect },
    { name: 'Delete', destructive: true },
    { name: 'Saving', loading: true, onPress: onSelect },
    { name: 'Unavailable', disabled: true, onPress: onSelect },
  ]
  await render(
    <TsukiProvider scheme="light">
      <RegistryCapture store={store} />
      <ActionSheet
        defaultVisible
        title="Manage item"
        description="Choose an action"
        actions={actions}
        onVisibleChange={onVisibleChange}
        testID="manage-sheet"
      />
    </TsukiProvider>,
  )

  expect(screen.getByText('Manage item')).toBeTruthy()
  expect(screen.getByText('Choose an action')).toBeTruthy()
  expect(screen.getByText('Change this item')).toBeTruthy()
  expect(screen.getByTestId('manage-sheet-action-2').props).toMatchObject({
    accessibilityRole: 'button',
    accessibilityState: { disabled: true, busy: true },
  })
  expect(screen.getByTestId('manage-sheet-action-3').props.accessibilityState.disabled).toBe(true)
  await fireEvent.press(screen.getByTestId('manage-sheet-action-2'))
  await fireEvent.press(screen.getByTestId('manage-sheet-action-3'))
  expect(onSelect).not.toHaveBeenCalled()

  await fireEvent.press(screen.getByTestId('manage-sheet-action-0'))
  expect(onSelect).toHaveBeenCalledWith(actions[0], 0)
  expect(onVisibleChange).toHaveBeenCalledWith(false)
  expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({
    visible: false,
    phase: 'exiting',
  })
})

it('switches a confirmed action to its confirmation card and cancels without selecting it', async () => {
  const onSelect = jest.fn()
  const onConfirm = jest.fn()
  const onVisibleChange = jest.fn()
  await render(
    <TsukiProvider theme={{ motion: { enabled: false } }}>
      <ActionSheet
        defaultVisible
        title="Action list"
        description="Choose one"
        actions={[
          {
            name: 'Delete item',
            onPress: onSelect,
            confirm: {
              title: 'Confirm deletion',
              description: 'This cannot be undone',
              onConfirm,
            },
          },
        ]}
        onVisibleChange={onVisibleChange}
        testID="confirm-sheet"
      />
    </TsukiProvider>,
  )

  await fireEvent.press(screen.getByTestId('confirm-sheet-action-0'))
  expect(screen.queryByText('Action list')).toBeNull()
  expect(screen.getByText('Confirm deletion')).toBeTruthy()
  expect(screen.getByText('This cannot be undone')).toBeTruthy()
  expect(onSelect).not.toHaveBeenCalled()
  expect(onConfirm).not.toHaveBeenCalled()
  expect(onVisibleChange).not.toHaveBeenCalled()
  await fireEvent.press(screen.getByTestId('confirm-sheet-cancel'))
  expect(onConfirm).not.toHaveBeenCalled()
  expect(onVisibleChange).toHaveBeenCalledWith(false)
})

it('closes a controlled ActionSheet after a successful confirmation', async () => {
  const store: RegistryStore = {}
  function ControlledSheet() {
    const [visible, setVisible] = useState(true)
    return (
      <ActionSheet
        visible={visible}
        onVisibleChange={setVisible}
        actions={[{ name: 'Proceed', confirm: { title: 'Confirm proceed' } }]}
        testID="controlled-confirm-sheet"
      />
    )
  }
  await render(
    <TsukiProvider theme={{ motion: { enabled: false } }}>
      <RegistryCapture store={store} />
      <ControlledSheet />
    </TsukiProvider>,
  )

  await fireEvent.press(screen.getByTestId('controlled-confirm-sheet-action-0'))
  await fireEvent.press(screen.getByTestId('controlled-confirm-sheet-confirm'))
  expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: false })
})

it('locks overlay and Back while confirming, keeps failures retryable, and closes after success', async () => {
  const store: RegistryStore = {}
  let rejectConfirmation!: (error: Error) => void
  let resolveConfirmation!: () => void
  const onConfirm = jest
    .fn<Promise<void>, []>()
    .mockImplementationOnce(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectConfirmation = reject
        }),
    )
    .mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          resolveConfirmation = resolve
        }),
    )
  const onVisibleChange = jest.fn()
  await render(
    <TsukiProvider theme={{ motion: { enabled: false } }}>
      <RegistryCapture store={store} />
      <ActionSheet
        defaultVisible
        actions={[{ name: 'Archive', confirm: { title: 'Confirm archive', onConfirm } }]}
        onVisibleChange={onVisibleChange}
        testID="async-confirm-sheet"
      />
    </TsukiProvider>,
  )
  await fireEvent.press(screen.getByTestId('async-confirm-sheet-action-0'))

  await fireEvent.press(screen.getByTestId('async-confirm-sheet-confirm'))
  expect(screen.getByTestId('async-confirm-sheet-confirm').props.accessibilityState).toMatchObject({
    disabled: true,
    busy: true,
  })
  expect(screen.getByTestId('async-confirm-sheet-cancel').props.accessibilityState.disabled).toBe(
    true,
  )
  expect(
    screen.getByTestId('async-confirm-sheet-confirm-loading', { includeHiddenElements: true }),
  ).toBeTruthy()
  await fireEvent.press(
    screen.getByTestId('async-confirm-sheet-mask', { includeHiddenElements: true }),
  )
  await act(async () => {
    expect(requireRegistry(store).dispatchBack()).toBe(true)
  })
  expect(onVisibleChange).not.toHaveBeenCalled()

  await act(async () => rejectConfirmation(new Error('try again')))
  expect(screen.getByText('Confirm archive')).toBeTruthy()
  expect(screen.getByTestId('async-confirm-sheet-confirm').props.accessibilityState.disabled).toBe(
    false,
  )
  await fireEvent.press(screen.getByTestId('async-confirm-sheet-confirm'))
  expect(screen.getByTestId('async-confirm-sheet-confirm').props.accessibilityState.busy).toBe(true)
  await act(async () => resolveConfirmation())
  expect(onVisibleChange).toHaveBeenCalledWith(false)
  expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: false })
})

it.each([
  ['light', '#F2F3F5', '#F7F8FA'],
  ['dark', '#2E2E30', '#232324'],
] as const)(
  'uses the visible fill color for action and cancel press feedback in the %s scheme',
  async (scheme, colorFill, colorSurface) => {
    await render(
      <TsukiProvider scheme={scheme}>
        <ActionSheet defaultVisible actions={[{ name: 'Choose' }]} testID="feedback-sheet" />
      </TsukiProvider>,
    )

    const feedbackColor = (testID: string) => {
      const feedback = screen
        .getByTestId(testID)
        .queryAll((instance) => instance.props.testID === 'tsuki-press-feedback-background')[0]
      return StyleSheet.flatten(feedback?.props.style)?.backgroundColor
    }

    expect(feedbackColor('feedback-sheet-action-0')).toBe(colorFill)
    expect(feedbackColor('feedback-sheet-cancel')).toBe(colorFill)
    expect(colorFill).not.toBe(colorSurface)
  },
)

it('keeps the bottom safe-area spacer inside the attached ActionSheet panel by default', async () => {
  const view = await render(
    <TsukiProvider scheme="light">
      <SafeAreaInsetsContext.Provider value={{ top: 0, right: 0, bottom: 24, left: 0 }}>
        <ActionSheet defaultVisible testID="safe-sheet" title="Safe area" />
      </SafeAreaInsetsContext.Provider>
    </TsukiProvider>,
  )

  const tree = view.toJSON()
  expect(findRenderedNode(tree, 'safe-sheet-container')?.children).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        props: expect.objectContaining({ testID: 'safe-sheet-safe-area' }),
      }),
    ]),
  )
  expect(findRenderedNode(tree, 'safe-sheet-safe-area')?.props?.style).toEqual(
    expect.arrayContaining([expect.objectContaining({ height: 24 })]),
  )
})

it('resolves ActionSheet loadingSize from an action, the component prop, and the theme', async () => {
  await render(
    <TsukiProvider theme={{ components: { ActionSheet: { loadingSize: 21 } } }}>
      <ActionSheet
        defaultVisible
        testID="sized-sheet"
        loadingSize={24}
        actions={[
          { name: 'Action override', loading: true, loadingSize: 28 },
          { name: 'Component override', loading: true },
        ]}
      />
      <ActionSheet
        defaultVisible
        testID="theme-sized-sheet"
        actions={[{ name: 'Theme override', loading: true }]}
      />
    </TsukiProvider>,
  )

  const progressBars = [
    'sized-sheet-action-0-loading',
    'sized-sheet-action-1-loading',
    'theme-sized-sheet-action-0-loading',
  ].map((testID) => screen.getByTestId(testID, { includeHiddenElements: true }))
  const loadingSizes = progressBars.map((progressBar) => {
    const indicator = progressBar.queryAll((instance) => {
      const style = StyleSheet.flatten(instance.props.style)
      return typeof style?.width === 'number' && style.width === style.height
    })[0]
    return StyleSheet.flatten(indicator?.props.style)?.width
  })
  expect(loadingSizes).toEqual([28, 24, 21])
})

it('places the bottom safe-area spacer outside an explicitly floating ActionSheet card', async () => {
  const view = await render(
    <TsukiProvider scheme="light">
      <SafeAreaInsetsContext.Provider value={{ top: 0, right: 0, bottom: 24, left: 0 }}>
        <ActionSheet
          defaultVisible
          safeAreaPlacement="wrapper"
          testID="floating-safe-sheet"
          title="Floating safe area"
        />
      </SafeAreaInsetsContext.Provider>
    </TsukiProvider>,
  )

  const tree = view.toJSON()
  expect(
    findRenderedNode(
      findRenderedNode(tree, 'floating-safe-sheet-container'),
      'floating-safe-sheet-safe-area',
    ),
  ).toBeUndefined()
  expect(findRenderedNode(tree, 'floating-safe-sheet-wrapper')?.children).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        props: expect.objectContaining({ testID: 'floating-safe-sheet-safe-area' }),
      }),
    ]),
  )
  expect(findRenderedNode(tree, 'floating-safe-sheet-safe-area')?.props?.style).toEqual(
    expect.arrayContaining([expect.objectContaining({ height: 24 })]),
  )
})

function findRenderedNode(
  value: unknown,
  testID: string,
): { props?: Record<string, unknown>; children?: unknown[] } | undefined {
  if (Array.isArray(value)) {
    for (const child of value) {
      const utils = findRenderedNode(child, testID)
      if (utils) return utils
    }
    return undefined
  }
  if (!value || typeof value !== 'object') return undefined
  const node = value as { props?: Record<string, unknown>; children?: unknown[] }
  if (node.props?.testID === testID) return node
  return findRenderedNode(node.children, testID)
}

it('honors closeOnSelect=false and cancels from the separated Cancel section', async () => {
  const store: RegistryStore = {}
  const onVisibleChange = jest.fn()
  await render(
    <TsukiProvider scheme="light">
      <RegistryCapture store={store} />
      <ActionSheet
        defaultVisible
        actions={[{ name: 'Keep open' }]}
        closeOnSelect={false}
        onVisibleChange={onVisibleChange}
        testID="persistent-sheet"
      />
    </TsukiProvider>,
  )

  await fireEvent.press(screen.getByTestId('persistent-sheet-action-0'))
  expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: true })
  expect(onVisibleChange).not.toHaveBeenCalled()
  await fireEvent.press(screen.getByTestId('persistent-sheet-cancel'))
  expect(onVisibleChange).toHaveBeenCalledWith(false)
  expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: false })
})

it('dismisses through the default mask and Android Back behavior', async () => {
  const store: RegistryStore = {}
  await render(
    <TsukiProvider scheme="light">
      <RegistryCapture store={store} />
      <ActionSheet defaultVisible title="Mask dismiss" testID="mask-sheet" />
    </TsukiProvider>,
  )

  const mask = screen.getByTestId('mask-sheet-mask', { includeHiddenElements: true })
  await fireEvent.press(mask)
  expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: false })

  await cleanup()
  const backStore: RegistryStore = {}
  await render(
    <TsukiProvider scheme="light">
      <RegistryCapture store={backStore} />
      <ActionSheet defaultVisible title="Back dismiss" />
    </TsukiProvider>,
  )
  await act(async () => {
    expect(requireRegistry(backStore).dispatchBack()).toBe(true)
  })
  expect(requireRegistry(backStore).getSnapshot()[0]).toMatchObject({ visible: false })
})

it('keeps the sheet open when overlay close and Back are disabled', async () => {
  const store: RegistryStore = {}
  await render(
    <TsukiProvider scheme="light">
      <RegistryCapture store={store} />
      <ActionSheet
        defaultVisible
        closeOnPressOverlay={false}
        closeOnBack={false}
        title="Stay open"
        testID="persistent-mask-sheet"
      />
    </TsukiProvider>,
  )

  await fireEvent.press(
    screen.getByTestId('persistent-mask-sheet-mask', { includeHiddenElements: true }),
  )
  await act(async () => {
    expect(requireRegistry(store).dispatchBack()).toBe(true)
  })
  expect(requireRegistry(store).getSnapshot()[0]).toMatchObject({ visible: true })
})

it('supports custom children, optional Cancel, and ActionSheet theme overrides', async () => {
  await render(
    <TsukiProvider scheme="light">
      <ConfigProvider
        theme={{ components: { ActionSheet: { itemMinHeight: 68, backgroundColor: '#fff1f2' } } }}
      >
        <ActionSheet
          defaultVisible
          cancelText={null}
          title="Custom panel"
          actions={[{ name: 'Themed action' }]}
          testID="custom-sheet"
        >
          Extra content
        </ActionSheet>
      </ConfigProvider>
    </TsukiProvider>,
  )

  expect(screen.getByTestId('custom-sheet-custom-content')).toBeTruthy()
  expect(screen.getByText('Extra content')).toBeTruthy()
  expect(screen.queryByTestId('custom-sheet-cancel')).toBeNull()
  expect(
    StyleSheet.flatten(screen.getByTestId('custom-sheet-action-0').props.style)?.minHeight,
  ).toBe(68)
  expect(screen.getByTestId('custom-sheet-container').props.className).toContain(
    'bg-tsuki-actionsheet-background',
  )
  expect(screen.getByTestId('custom-sheet-container').props.className).toContain(
    'rounded-t-tsuki-actionsheet',
  )
  expect(screen.getByTestId('custom-sheet-container').props.className).not.toMatch(
    /\brounded-tsuki-actionsheet\b/,
  )
})

it('separates cancel container and cancelText slots and avoids injecting a ConfigProvider scope', async () => {
  const observedKinds = new Set<ThemeScopeKind>()
  await render(
    <TsukiProvider
      renderThemeScope={({ kind, children }) => {
        observedKinds.add(kind)
        return children
      }}
      scheme="light"
    >
      <ActionSheet visible={false} title="Closed sheet" />
    </TsukiProvider>,
  )
  expect(observedKinds.has('scope')).toBe(false)

  await cleanup()
  await render(
    <TsukiProvider scheme="light">
      <ActionSheet
        defaultVisible
        cancelText="Dismiss"
        classNames={{ cancel: 'bg-rose-50', cancelText: 'text-rose-600' }}
        styles={{ cancel: { paddingVertical: 16 }, cancelText: { letterSpacing: 1 } }}
        testID="slots-sheet"
      />
    </TsukiProvider>,
  )

  const cancelButton = screen.getByTestId('slots-sheet-cancel')
  const cancelLabel = screen.getByText('Dismiss')
  expect(cancelButton.props.className).toContain('bg-rose-50')
  expect(cancelButton.props.className).not.toContain('text-rose-600')
  expect(StyleSheet.flatten(cancelButton.props.style)).toMatchObject({ paddingVertical: 16 })
  expect(cancelLabel.props.className).toContain('text-rose-600')
  expect(cancelLabel.props.className).not.toContain('bg-rose-50')
  expect(StyleSheet.flatten(cancelLabel.props.style)).toMatchObject({ letterSpacing: 1 })
})

it('lets title, actionName, and cancelText slots override default typography', async () => {
  await render(
    <TsukiProvider scheme="light">
      <ActionSheet
        defaultVisible
        title="Typography title"
        cancelText="Typography cancel"
        actions={[{ name: 'Typography action' }]}
        classNames={{
          title: 'text-[22px] font-normal text-rose-600',
          actionName: 'text-[19px] font-light text-sky-600',
          cancelText: 'text-[18px] font-medium text-violet-600',
        }}
        styles={{
          title: { fontSize: 23, fontWeight: '400', lineHeight: 28, color: '#111111' },
          actionName: { fontSize: 19, fontWeight: '300', lineHeight: 24, color: '#222222' },
          cancelText: { fontSize: 18, fontWeight: '500', lineHeight: 22, color: '#333333' },
        }}
        testID="typography-sheet"
      />
    </TsukiProvider>,
  )

  expect(screen.getByText('Typography title').props.className).toContain('font-normal')
  expect(StyleSheet.flatten(screen.getByText('Typography title').props.style)).toMatchObject({
    fontSize: 23,
    fontWeight: '400',
    lineHeight: 28,
    color: '#111111',
  })
  expect(screen.getByText('Typography action').props.className).toContain('font-light')
  expect(StyleSheet.flatten(screen.getByText('Typography action').props.style)).toMatchObject({
    fontSize: 19,
    fontWeight: '300',
    lineHeight: 24,
    color: '#222222',
  })
  expect(screen.getByText('Typography cancel').props.className).toContain('font-medium')
  expect(StyleSheet.flatten(screen.getByText('Typography cancel').props.style)).toMatchObject({
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 22,
    color: '#333333',
  })
})

it('continues to consume the legacy item, label, footer, and cancelLabel style slots', async () => {
  await render(
    <TsukiProvider scheme="light">
      <ActionSheet
        defaultVisible
        actions={[{ name: 'Legacy action' }]}
        cancelText="Legacy cancel"
        styles={{
          item: { borderTopWidth: 1 },
          label: { letterSpacing: 2 },
          footer: { paddingTop: 3 },
          cancelLabel: { fontWeight: 'bold' },
        }}
        testID="legacy-styles-sheet"
      />
    </TsukiProvider>,
  )

  expect(
    StyleSheet.flatten(screen.getByTestId('legacy-styles-sheet-action-0').props.style),
  ).toMatchObject({ borderTopWidth: 1 })
  expect(StyleSheet.flatten(screen.getByText('Legacy action').props.style)).toMatchObject({
    letterSpacing: 2,
  })
  expect(
    StyleSheet.flatten(screen.getByText('Legacy cancel').parent?.parent?.props.style),
  ).toMatchObject({ paddingTop: 3 })
  expect(StyleSheet.flatten(screen.getByText('Legacy cancel').props.style)).toMatchObject({
    fontWeight: 'bold',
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
