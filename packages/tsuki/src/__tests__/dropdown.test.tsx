/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { useState } from 'react'
import type { ReactNode } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { Pressable, StyleSheet, Text } from 'react-native'
import type { LayoutChangeEvent } from 'react-native'
import { Dropdown, TsukiProvider } from '..'
import { measureViewInWindow } from '../floating/measure'

jest.mock('../overlay/transition', () => {
  const React = jest.requireActual('react')
  return {
    OverlayEntryTransition: ({ entry }: { entry: { content: ReactNode; mask?: ReactNode } }) =>
      React.createElement(React.Fragment, null, entry.mask, entry.content),
  }
})

jest.mock('../floating/measure', () => ({ measureViewInWindow: jest.fn() }))

beforeEach(() => {
  jest.mocked(measureViewInWindow).mockImplementation((view) => {
    const testID = (view as unknown as { props?: { testID?: string } } | null)?.props?.testID
    return Promise.resolve(
      testID === 'tsuki-overlay-host'
        ? { x: 0, y: 0, width: 320, height: 640 }
        : { x: 24, y: 30, width: 120, height: 44 },
    )
  })
})

afterEach(() => {
  cleanup()
  jest.clearAllMocks()
})

it('opens and closes an uncontrolled options menu and reports selection', async () => {
  const onSelect = jest.fn()
  const onVisibleChange = jest.fn()
  await render(
    <TsukiProvider scheme="light">
      <Dropdown
        onSelect={onSelect}
        onVisibleChange={onVisibleChange}
        selectedValue="edit"
        classNames={{
          root: 'trigger-root',
          item: 'menu-item',
          label: 'menu-label',
          description: 'menu-description',
          icon: 'menu-icon',
          extra: 'menu-extra',
          divider: 'menu-divider',
        }}
        styles={{
          item: { minHeight: 52 },
          label: { fontSize: 13 },
          description: { fontSize: 12 },
          icon: { padding: 1 },
          extra: { marginLeft: 4 },
          divider: { height: 2 },
        }}
        options={[
          { value: 'edit', label: 'Edit', description: 'Profile', icon: '✎', extra: '⌘E' },
          { value: 'remove', label: 'Remove', danger: true },
          { value: 'disabled', label: 'Disabled', disabled: true },
        ]}
        showDivider
        testID="dropdown-trigger"
      >
        <Text>Actions</Text>
      </Dropdown>
    </TsukiProvider>,
  )

  await fireEvent.press(screen.getByRole('button', { name: 'Actions' }))
  expect(onVisibleChange).toHaveBeenLastCalledWith(true)
  expect(screen.getByText('Edit')).toBeTruthy()
  expect(screen.getByText('Remove')).toBeTruthy()
  expect(screen.getByTestId('dropdown-trigger').props.className).toContain('trigger-root')
  expect(screen.getByText('Edit').props.className).toContain('menu-label')
  expect(screen.getByText('Edit').props.className).toContain('font-semibold')
  expect(screen.getByText('Remove').props.className).toContain('text-tsuki-danger')
  expect(screen.getByText('Profile').props.className).toContain('menu-description')
  expect(screen.getByText('✎').parent?.props.className).toContain('menu-icon')
  expect(screen.getByText('⌘E').parent?.props.className).toContain('menu-extra')
  expect(
    StyleSheet.flatten(screen.getByRole('menuitem', { name: /Edit/ }).props.style),
  ).toMatchObject({
    minHeight: 52,
  })
  await setLayout('dropdown-trigger', 120, 44)
  await setLayout('tsuki-dropdown-content', 120, 180)
  await waitFor(() =>
    expect(screen.getByTestId('tsuki-dropdown-positioner').props.pointerEvents).toBe('box-none'),
  )
  await fireEvent.press(screen.getByRole('menuitem', { name: 'Remove' }))
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'remove' }), 1)
  expect(onVisibleChange).toHaveBeenLastCalledWith(false)
  expect(screen.getByTestId('tsuki-dropdown-content').props.className).toContain(
    'bg-tsuki-surface-elevated',
  )
})

it('keeps controlled visibility under owner control and leaves manual triggers interactive', async () => {
  const onVisibleChange = jest.fn()
  const onManualPress = jest.fn()
  const state: { set?: (visible: boolean) => void } = {}
  function Controlled() {
    const [visible, setVisible] = useState(false)
    state.set = setVisible
    return (
      <Dropdown
        onVisibleChange={onVisibleChange}
        trigger="manual"
        visible={visible}
        content="Manual content"
      >
        <Pressable accessibilityRole="button" onPress={onManualPress}>
          <Text>Manual button</Text>
        </Pressable>
      </Dropdown>
    )
  }

  await render(
    <TsukiProvider scheme="light">
      <Controlled />
    </TsukiProvider>,
  )
  await fireEvent.press(screen.getByRole('button', { name: 'Manual button' }))
  expect(onManualPress).toHaveBeenCalledTimes(1)
  expect(onVisibleChange).not.toHaveBeenCalled()
  expect(screen.queryByText('Manual content')).toBeNull()
  await act(async () => state.set?.(true))
  expect(screen.getByText('Manual content')).toBeTruthy()
  await act(async () => state.set?.(false))
})

it('keeps the measured exit position stable while disabling the closed panel', async () => {
  const state: { set?: (visible: boolean) => void } = {}
  const onExited = jest.fn()
  function ControlledDropdown() {
    const [visible, setVisible] = useState(true)
    state.set = setVisible
    return (
      <Dropdown
        content="Exit content"
        onVisibleChange={jest.fn()}
        visible={visible}
        afterClose={onExited}
        testID="exit-trigger"
      >
        <Text>Anchor</Text>
      </Dropdown>
    )
  }

  await render(
    <TsukiProvider scheme="light">
      <ControlledDropdown />
    </TsukiProvider>,
  )
  await setLayout('exit-trigger', 120, 44)
  await setLayout('tsuki-dropdown-content', 120, 100)
  await waitFor(() => {
    expect(
      StyleSheet.flatten(screen.getByTestId('tsuki-dropdown-positioner').props.style),
    ).toMatchObject({ left: 24, top: 80 })
  })
  const position = StyleSheet.flatten(screen.getByTestId('tsuki-dropdown-positioner').props.style)
  const shadow = '0px 4px 12px rgba(0, 0, 0, 0.08)'
  expect(
    StyleSheet.flatten(screen.getByTestId('tsuki-dropdown-content').props.style).boxShadow,
  ).toBe(shadow)

  await act(async () => state.set?.(false))

  expect(screen.getByTestId('tsuki-dropdown-positioner').props.pointerEvents).toBe('box-none')
  expect(screen.getByTestId('tsuki-dropdown-content').props.pointerEvents).toBe('none')
  expect(
    StyleSheet.flatten(screen.getByTestId('tsuki-dropdown-content').props.style).boxShadow,
  ).toBe(shadow)
  expect(
    StyleSheet.flatten(screen.getByTestId('tsuki-dropdown-positioner').props.style),
  ).toMatchObject({ left: position.left, top: position.top })
  expect(onExited).not.toHaveBeenCalled()
})

it('renders custom content in a bounded scroll panel with semantic style slots', async () => {
  await render(
    <TsukiProvider scheme="light">
      <Dropdown
        classNames={{ content: 'custom-panel', list: 'custom-list', root: 'custom-root' }}
        content="Custom content"
        maxHeight={120}
        matchTriggerWidth
        styles={{
          content: { borderRadius: 4, boxShadow: '0px 8px 20px rgba(0, 0, 0, 0.16)' },
          item: { minHeight: 50 },
        }}
        testID="custom-dropdown"
        visible
      >
        <Text>Anchor</Text>
      </Dropdown>
    </TsukiProvider>,
  )

  await setLayout('custom-dropdown', 160, 44)
  await setLayout('tsuki-dropdown-content', 160, 120)
  const panel = screen.getByTestId('tsuki-dropdown-content')
  const list = screen.getByTestId('tsuki-dropdown-list')
  expect(panel.props.className).toContain('custom-panel')
  expect(StyleSheet.flatten(panel.props.style)).toMatchObject({
    width: 160,
    maxHeight: 120,
    borderRadius: 4,
    boxShadow: '0px 8px 20px rgba(0, 0, 0, 0.16)',
  })
  expect(list.props.nestedScrollEnabled).toBe(true)
  expect(list.props.keyboardShouldPersistTaps).toBe('handled')
  expect(list.props.showsVerticalScrollIndicator).toBe(false)
  expect(StyleSheet.flatten(list.props.style).maxHeight).toBe(120)
  expect(screen.getByText('Custom content')).toBeTruthy()
})

it('shows an empty state and safely renders primitive text labels', async () => {
  await render(
    <TsukiProvider scheme="light">
      <Dropdown
        classNames={{ empty: 'empty-state' }}
        empty="Nothing here"
        options={[]}
        testID="empty-dropdown"
        visible
      >
        <Text>Anchor</Text>
      </Dropdown>
    </TsukiProvider>,
  )
  expect(screen.getByText('Nothing here')).toBeTruthy()
  expect(screen.getByText('Nothing here').props.className).toContain('empty-state')
})

it('keeps the panel open when closeOnSelect is false and ignores disabled rows', async () => {
  const onSelect = jest.fn()
  await render(
    <TsukiProvider scheme="light">
      <Dropdown
        closeOnSelect={false}
        onSelect={onSelect}
        options={[
          { value: 'locked', label: 'Locked', disabled: true },
          { value: 'custom', label: 'Default label' },
        ]}
        renderOption={(option) => option.value}
        testID="persistent-dropdown"
        visible
      >
        <Text>Anchor</Text>
      </Dropdown>
    </TsukiProvider>,
  )
  await setLayout('persistent-dropdown', 140, 44)
  await setLayout('tsuki-dropdown-content', 140, 120)
  await waitFor(() =>
    expect(screen.getByTestId('tsuki-dropdown-positioner').props.pointerEvents).toBe('box-none'),
  )
  expect(screen.getByText('custom')).toBeTruthy()
  await fireEvent.press(screen.getByRole('menuitem', { name: 'locked' }))
  expect(onSelect).not.toHaveBeenCalled()
  await fireEvent.press(screen.getByRole('menuitem', { name: 'custom' }))
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'custom' }), 1)
  expect(screen.getByText('custom')).toBeTruthy()
})

async function setLayout(testID: string, width: number, height: number) {
  const node = screen.getByTestId(testID, { includeHiddenElements: true }) as unknown as {
    props: { onLayout?: (event: LayoutChangeEvent) => void }
  }
  await act(async () => {
    node.props.onLayout?.({
      nativeEvent: { layout: { x: 0, y: 0, width, height } },
    } as LayoutChangeEvent)
  })
}
