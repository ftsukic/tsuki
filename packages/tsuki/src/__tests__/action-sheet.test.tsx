/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import type { ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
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
