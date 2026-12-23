/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { StrictMode } from 'react'
import type { ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { Pressable, Text } from 'react-native'
import {
  ActionSheetServiceBridge,
  TsukiProvider,
  createActionSheetService,
  useActionSheet,
} from '..'
import type { ActionSheetHandle, ActionSheetResult } from '..'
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

it('rejects calls without a mounted Bridge', async () => {
  const service = createActionSheetService()
  await expect(service.show({ title: 'Unbound' })).rejects.toThrow(
    'ActionSheetService requires a mounted ActionSheetServiceBridge inside TsukiProvider.',
  )
  await expect(service.open({ title: 'Unbound' }).result).rejects.toThrow(
    'ActionSheetService requires a mounted ActionSheetServiceBridge inside TsukiProvider.',
  )
})

it('returns the selected action and index, supports update, and closes programmatically', async () => {
  const service = createActionSheetService()
  const store: RegistryStore = {}
  const actions = [{ name: 'Copy' }, { name: 'Move' }]
  const afterOpen = jest.fn()
  const afterClose = jest.fn()
  await render(
    <TsukiProvider scheme="light">
      <ActionSheetServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  let handle!: ActionSheetHandle
  await act(async () => {
    handle = service.open({ title: 'Choose destination', actions, afterOpen, afterClose })
  })
  expect(screen.getByText('Choose destination')).toBeTruthy()
  await act(async () => handle.update({ title: 'Choose folder' }))
  expect(screen.queryByText('Choose destination')).toBeNull()
  expect(screen.getByText('Choose folder')).toBeTruthy()
  const entering = requireRegistry(store).getSnapshot()[0]
  await act(async () => {
    expect(requireRegistry(store).completeEnter(entering.id, entering.generation)).toBe(true)
  })
  expect(afterOpen).toHaveBeenCalledTimes(1)

  await fireEvent.press(screen.getByTestId('action-sheet-action-1'))
  await expect(handle.result).resolves.toEqual({ action: actions[1], index: 1 })
  const exiting = requireRegistry(store).getSnapshot()[0]
  expect(exiting.phase).toBe('exiting')
  await act(async () => {
    expect(requireRegistry(store).completeExit(exiting.id, exiting.generation)).toBe(true)
  })
  expect(afterClose).toHaveBeenCalledTimes(1)

  let closeHandle!: ActionSheetHandle
  await act(async () => {
    closeHandle = service.open({ title: 'Close me' })
  })
  await act(async () => closeHandle.close())
  await expect(closeHandle.result).resolves.toEqual({ dismissed: true, reason: 'programmatic' })
})

it('supports confirmed actions through open, update, and show without resolving before confirmation', async () => {
  const service = createActionSheetService()
  const store: RegistryStore = {}
  let resolveConfirmation!: () => void
  const action = {
    name: 'Delete',
    confirm: {
      title: 'Confirm delete',
      onConfirm: () =>
        new Promise<void>((resolve) => {
          resolveConfirmation = resolve
        }),
    },
  }
  await render(
    <TsukiProvider theme={{ motion: { enabled: false } }}>
      <ActionSheetServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  let handle!: ActionSheetHandle
  await act(async () => {
    handle = service.open({ actions: [action], title: 'Options' })
  })
  await act(async () => handle.update({ title: 'Updated options' }))
  expect(screen.getByText('Updated options')).toBeTruthy()
  await fireEvent.press(screen.getByTestId('action-sheet-action-0'))
  expect(screen.getByText('Confirm delete')).toBeTruthy()
  await fireEvent.press(screen.getByTestId('action-sheet-confirm'))

  let settled = false
  void handle.result.then(() => {
    settled = true
  })
  await Promise.resolve()
  expect(settled).toBe(false)
  await fireEvent.press(screen.getByTestId('action-sheet-mask', { includeHiddenElements: true }))
  await act(async () => {
    expect(requireRegistry(store).dispatchBack()).toBe(true)
  })
  expect(settled).toBe(false)

  await act(async () => resolveConfirmation())
  await expect(handle.result).resolves.toEqual({ action, index: 0 })
  const exiting = requireRegistry(store).getSnapshot()[0]
  expect(exiting).toMatchObject({ visible: false, phase: 'exiting' })
  await act(async () => {
    expect(requireRegistry(store).completeExit(exiting.id, exiting.generation)).toBe(true)
  })

  let showResult!: Promise<ActionSheetResult>
  await act(async () => {
    showResult = service.show({
      actions: [{ name: 'Keep', confirm: { title: 'Confirm keep', onConfirm: () => undefined } }],
    })
  })
  await fireEvent.press(screen.getByTestId('action-sheet-action-0'))
  await fireEvent.press(screen.getByTestId('action-sheet-confirm'))
  await expect(showResult).resolves.toEqual({
    action: { name: 'Keep', confirm: { title: 'Confirm keep', onConfirm: expect.any(Function) } },
    index: 0,
  })
})

it('resolves Cancel, overlay, and Back dismissal reasons from show()', async () => {
  const service = createActionSheetService()
  const store: RegistryStore = {}
  await render(
    <TsukiProvider scheme="light">
      <ActionSheetServiceBridge service={service} />
      <RegistryCapture store={store} />
    </TsukiProvider>,
  )

  let cancelResult!: Promise<ActionSheetResult>
  await act(async () => {
    cancelResult = service.show({ title: 'Cancel this' })
  })
  await fireEvent.press(screen.getByTestId('action-sheet-cancel'))
  await expect(cancelResult).resolves.toEqual({ dismissed: true, reason: 'cancel' })
  await act(async () => completeExit(store))

  let overlayResult!: Promise<ActionSheetResult>
  await act(async () => {
    overlayResult = service.show({ title: 'Overlay this' })
  })
  await fireEvent.press(screen.getByTestId('action-sheet-mask', { includeHiddenElements: true }))
  await expect(overlayResult).resolves.toEqual({ dismissed: true, reason: 'overlay' })
  await act(async () => completeExit(store))

  let backResult!: Promise<ActionSheetResult>
  await act(async () => {
    backResult = service.show({ title: 'Back this' })
  })
  await act(async () => {
    expect(requireRegistry(store).dispatchBack()).toBe(true)
  })
  await expect(backResult).resolves.toEqual({ dismissed: true, reason: 'back' })
})

it('supports in-tree useActionSheet and returns the selected result', async () => {
  const results: ActionSheetResult[] = []

  function Consumer() {
    const actionSheet = useActionSheet()
    return (
      <Pressable
        testID="open-hook-sheet"
        onPress={() => {
          void actionSheet
            .show({ title: 'Hook sheet', actions: [{ name: 'Select me' }] })
            .then((result) => results.push(result))
        }}
      >
        <Text>Open</Text>
      </Pressable>
    )
  }

  await render(
    <TsukiProvider scheme="light">
      <Consumer />
    </TsukiProvider>,
  )
  await fireEvent.press(screen.getByTestId('open-hook-sheet'))
  expect(screen.getByText('Hook sheet')).toBeTruthy()
  expect(screen.getByTestId('popup-container').props.className).toContain(
    'rounded-t-tsuki-actionsheet',
  )
  expect(screen.getByTestId('popup-container').props.className).not.toMatch(
    /\brounded-tsuki-actionsheet\b/,
  )
  await fireEvent.press(screen.getByTestId('action-sheet-action-0'))
  expect(results).toEqual([{ action: { name: 'Select me' }, index: 0 }])
})

it('survives StrictMode Bridge replay and dismisses pending work when its Root unmounts', async () => {
  const service = createActionSheetService()
  const view = await render(
    <StrictMode>
      <TsukiProvider scheme="light">
        <ActionSheetServiceBridge service={service} />
      </TsukiProvider>
    </StrictMode>,
  )

  let handle!: ActionSheetHandle
  await act(async () => {
    handle = service.open({ title: 'Root scoped' })
  })
  expect(screen.getByText('Root scoped')).toBeTruthy()
  await act(async () => {
    view.unmount()
    await Promise.resolve()
    await Promise.resolve()
  })
  await expect(handle.result).resolves.toEqual({ dismissed: true, reason: 'programmatic' })
  await expect(service.show({ title: 'No Root' })).rejects.toThrow(
    'ActionSheetService requires a mounted ActionSheetServiceBridge inside TsukiProvider.',
  )
})

function RegistryCapture({ store }: { store: RegistryStore }) {
  store.registry = useOverlayRuntime().registry
  return null
}

function requireRegistry(store: RegistryStore) {
  if (!store.registry) throw new Error('The test did not capture a Root OverlayRegistry.')
  return store.registry
}

function completeExit(store: RegistryStore) {
  const exiting = requireRegistry(store)
    .getSnapshot()
    .find((entry) => entry.phase === 'exiting')
  if (!exiting) throw new Error('The ActionSheet did not start its exit transition.')
  requireRegistry(store).completeExit(exiting.id, exiting.generation)
}

interface RegistryStore {
  registry?: OverlayRegistry
}
