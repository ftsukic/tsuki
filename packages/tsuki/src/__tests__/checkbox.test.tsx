/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { createRef } from 'react'
import type { ComponentRef, ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import type { Pressable, StyleProp, ViewStyle } from 'react-native'
import { Checkbox, CheckboxGroup, ConfigProvider, TsukiProvider } from '..'
import type { CheckboxGroupRef } from '..'

function themed(children: ReactNode) {
  return <TsukiProvider scheme="light">{children}</TsukiProvider>
}

function styleOf(node: { props: { style?: StyleProp<ViewStyle> } }) {
  return StyleSheet.flatten(node.props.style)
}

afterEach(async () => {
  await cleanup()
  jest.clearAllMocks()
})

it('supports standalone controlled and uncontrolled state, mixed accessibility, shapes, and label order', async () => {
  const onChange = jest.fn()
  const view = await render(
    themed(
      <>
        <Checkbox defaultChecked testID="uncontrolled-checkbox" onChange={onChange}>
          Remember me
        </Checkbox>
        <Checkbox
          checked={false}
          indeterminate
          labelPosition="left"
          shape="round"
          testID="mixed-checkbox"
        >
          Partially selected
        </Checkbox>
      </>,
    ),
  )

  expect(
    screen.getByRole('checkbox', { name: 'Remember me' }).props.accessibilityState.checked,
  ).toBe(true)
  expect(screen.getByTestId('uncontrolled-checkbox-check-icon')).toBeTruthy()
  await fireEvent.press(screen.getByTestId('uncontrolled-checkbox'))
  expect(screen.getByTestId('uncontrolled-checkbox').props.accessibilityState.checked).toBe(false)
  expect(onChange).toHaveBeenCalledWith(false)

  const mixed = screen.getByRole('checkbox', { name: 'Partially selected' })
  expect(mixed.props.accessibilityState).toMatchObject({ checked: 'mixed' })
  expect(screen.getByTestId('mixed-checkbox-minus-icon')).toBeTruthy()
  expect(screen.getByTestId('mixed-checkbox-indicator').props.className).toContain('rounded-full')
  await fireEvent.press(screen.getByTestId('mixed-checkbox'))
  expect(mixed.props.accessibilityState.checked).toBe('mixed')

  await view.rerender(
    themed(
      <Checkbox checked testID="controlled-checkbox" onChange={onChange}>
        Controlled
      </Checkbox>,
    ),
  )
  await fireEvent.press(screen.getByTestId('controlled-checkbox'))
  expect(onChange).toHaveBeenLastCalledWith(false)
  expect(screen.getByTestId('controlled-checkbox').props.accessibilityState.checked).toBe(true)
})

it('supports options and children groups, controlled updates, max limits, and disabled items', async () => {
  const onGroupChange = jest.fn()
  const view = await render(
    themed(
      <CheckboxGroup
        options={[
          { value: 'email', label: 'Email' },
          { value: 'push', label: 'Push', disabled: true },
        ]}
        testID="options-group"
        value={['email']}
        onChange={onGroupChange}
      />,
    ),
  )

  await fireEvent.press(screen.getByRole('checkbox', { name: 'Email' }))
  expect(onGroupChange).toHaveBeenCalledWith([])
  expect(screen.getByRole('checkbox', { name: 'Email' }).props.accessibilityState.checked).toBe(
    true,
  )
  expect(screen.getByRole('checkbox', { name: 'Push' }).props.accessibilityState.disabled).toBe(
    true,
  )

  await view.rerender(
    themed(
      <CheckboxGroup
        testID="children-group"
        value={['first']}
        max={1}
        direction="horizontal"
        onChange={onGroupChange}
      >
        <Checkbox value="first">First</Checkbox>
        <Checkbox value="second">Second</Checkbox>
      </CheckboxGroup>,
    ),
  )
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Second' }))
  expect(onGroupChange).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('checkbox', { name: 'Second' }).props.accessibilityState.checked).toBe(
    false,
  )
  expect(screen.getByTestId('children-group').props.className).toContain('flex-row')
})

it('exposes toggleAll for select, clear, invert, skipDisabled, and preserves values outside the list', async () => {
  const ref = createRef<CheckboxGroupRef>()
  const onChange = jest.fn()
  await render(
    themed(
      <CheckboxGroup
        ref={ref}
        options={[
          { value: 'available', label: 'Available' },
          { value: 'locked', label: 'Locked', disabled: true },
        ]}
        defaultValue={['outside']}
        onChange={onChange}
      />,
    ),
  )

  expect(ref.current?.toggleAll).toEqual(expect.any(Function))
  await act(async () => ref.current?.toggleAll(true))
  expect(screen.getByRole('checkbox', { name: 'Available' }).props.accessibilityState.checked).toBe(
    true,
  )
  expect(screen.getByRole('checkbox', { name: 'Locked' }).props.accessibilityState.checked).toBe(
    true,
  )
  expect(onChange).toHaveBeenLastCalledWith(['outside', 'available', 'locked'])

  await act(async () => ref.current?.toggleAll({ checked: false, skipDisabled: true }))
  expect(screen.getByRole('checkbox', { name: 'Available' }).props.accessibilityState.checked).toBe(
    false,
  )
  expect(screen.getByRole('checkbox', { name: 'Locked' }).props.accessibilityState.checked).toBe(
    true,
  )
  expect(onChange).toHaveBeenLastCalledWith(['outside', 'locked'])

  await act(async () => ref.current?.toggleAll())
  expect(onChange).toHaveBeenLastCalledWith(['outside', 'locked', 'available'])
  await act(async () => ref.current?.toggleAll(false))
  expect(onChange).toHaveBeenLastCalledWith(['outside'])

  const skipDisabledRef = createRef<CheckboxGroupRef>()
  const skipDisabledChange = jest.fn()
  await render(
    themed(
      <CheckboxGroup
        ref={skipDisabledRef}
        options={[
          { value: 'available', label: 'Available 2' },
          { value: 'locked', label: 'Locked 2', disabled: true },
        ]}
        value={['outside', 'locked']}
        onChange={skipDisabledChange}
      />,
    ),
  )
  await act(async () => skipDisabledRef.current?.toggleAll({ checked: true, skipDisabled: true }))
  expect(skipDisabledChange).toHaveBeenCalledWith(['outside', 'locked', 'available'])
})

it('applies theme tokens, button variants, equal layout, semantic slots, and style precedence', async () => {
  const ref = createRef<ComponentRef<typeof Pressable>>()
  await render(
    <TsukiProvider scheme="light">
      <ConfigProvider
        theme={{ semantic: { colorPrimary: '#7c3aed' }, components: { Checkbox: { size: 24 } } }}
      >
        <Checkbox
          ref={ref}
          checked
          className="consumer-root"
          classNames={{ root: 'consumer-root-slot', indicator: 'consumer-indicator-slot' }}
          styles={{ root: { opacity: 0.75 }, indicator: { borderRadius: 2 } }}
          style={{ opacity: 0.5 }}
          testID="styled-checkbox"
        >
          Styled
        </Checkbox>
        <CheckboxGroup
          buttonLayout="equal"
          buttonColumns={2}
          className="equal-group"
          options={[
            { value: 'one', label: 'One' },
            { value: 'two', label: 'Two' },
            { value: 'three', label: 'Three' },
          ]}
          variant="button"
          value={['two']}
          testID="equal-checkbox-group"
        />
      </ConfigProvider>
    </TsukiProvider>,
  )

  expect(ref.current).not.toBeNull()
  expect(screen.getByTestId('styled-checkbox').props.className).toContain('consumer-root')
  expect(screen.getByTestId('styled-checkbox').props.className).toContain('consumer-root-slot')
  expect(screen.getByTestId('styled-checkbox-indicator').props.className).toContain(
    'consumer-indicator-slot',
  )
  expect(styleOf(screen.getByTestId('styled-checkbox'))).toMatchObject({ opacity: 0.5 })
  expect(styleOf(screen.getByTestId('styled-checkbox-indicator'))).toMatchObject({
    borderRadius: 2,
  })
  expect(screen.getByTestId('equal-checkbox-group').props.className).toContain('equal-group')
  expect(screen.getByRole('checkbox', { name: 'Two' }).props.accessibilityState.checked).toBe(true)
  expect(screen.getByRole('checkbox', { name: 'Three' }).props.accessibilityState.checked).toBe(
    false,
  )
})

it('keeps horizontal equal checkbox columns inside full-width rows', async () => {
  await render(
    <CheckboxGroup
      direction="horizontal"
      buttonLayout="equal"
      buttonColumns={3}
      variant="button"
      options={[
        { value: 'one', label: 'One' },
        { value: 'two', label: 'Two' },
        { value: 'three', label: 'Three' },
      ]}
      testID="horizontal-equal-checkbox-group"
    />,
  )

  const root = screen.getByTestId('horizontal-equal-checkbox-group')
  expect(root.props.className).toContain('flex-col')
  expect(root.props.className).toContain('w-full')
  const row = root.props.children[0]
  expect(row.props.className).toContain('w-full')
  expect(StyleSheet.flatten(row.props.style)).toMatchObject({ width: '100%', flexDirection: 'row' })
  for (const item of row.props.children) {
    expect(StyleSheet.flatten(item.props.style)).toMatchObject({ flex: 1, minWidth: 0 })
  }
})
