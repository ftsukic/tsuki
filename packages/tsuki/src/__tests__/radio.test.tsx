/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { createRef } from 'react'
import type { ComponentRef, ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import type { Pressable, StyleProp, View, ViewStyle } from 'react-native'
import { ConfigProvider, Radio, RadioGroup, TsukiProvider } from '..'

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

it('supports standalone controlled and uncontrolled selection and ignores pressing the selected radio', async () => {
  const onChange = jest.fn()
  await render(
    themed(
      <>
        <Radio defaultChecked testID="default-radio" onChange={onChange}>
          Default selected
        </Radio>
        <Radio checked={false} testID="controlled-radio" onChange={onChange}>
          Controlled
        </Radio>
      </>,
    ),
  )

  await fireEvent.press(screen.getByTestId('default-radio'))
  expect(onChange).not.toHaveBeenCalled()
  expect(
    screen.getByRole('radio', { name: 'Default selected' }).props.accessibilityState.selected,
  ).toBe(true)

  await fireEvent.press(screen.getByTestId('controlled-radio'))
  expect(onChange).toHaveBeenCalledWith(true)
  expect(screen.getByTestId('controlled-radio').props.accessibilityState.selected).toBe(false)

  await fireEvent.press(screen.getByTestId('controlled-radio'))
  expect(onChange).toHaveBeenCalledTimes(2)
})

it('supports radio groups with options and children and reports selection at both levels', async () => {
  const groupChange = jest.fn()
  const itemChange = jest.fn()
  const view = await render(
    themed(
      <RadioGroup
        options={[
          { value: 'daily', label: 'Daily' },
          { value: 'weekly', label: 'Weekly', disabled: true },
        ]}
        defaultValue="daily"
        testID="radio-options-group"
        onChange={groupChange}
      />,
    ),
  )

  expect(screen.getByRole('radiogroup').props.accessibilityRole).toBe('radiogroup')
  expect(screen.getByRole('radio', { name: 'Weekly' }).props.accessibilityState.disabled).toBe(true)
  await fireEvent.press(screen.getByRole('radio', { name: 'Daily' }))
  expect(groupChange).not.toHaveBeenCalled()

  await view.rerender(
    themed(
      <RadioGroup
        defaultValue="small"
        direction="horizontal"
        testID="radio-children-group"
        onChange={groupChange}
      >
        <Radio value="small" onChange={itemChange}>
          Small
        </Radio>
        <Radio value="large">Large</Radio>
      </RadioGroup>,
    ),
  )
  await fireEvent.press(screen.getByRole('radio', { name: 'Large' }))
  expect(groupChange).toHaveBeenCalledWith('large')
  expect(itemChange).not.toHaveBeenCalled()
  expect(screen.getByRole('radio', { name: 'Large' }).props.accessibilityState.selected).toBe(true)

  await fireEvent.press(screen.getByRole('radio', { name: 'Small' }))
  expect(itemChange).toHaveBeenCalledWith(true)
  expect(groupChange).toHaveBeenLastCalledWith('small')
})

it('renders dot, round, and square shapes with semantic labels and checked colors', async () => {
  await render(
    themed(
      <>
        <Radio checked testID="dot-radio">
          Dot
        </Radio>
        <Radio
          checked
          checkedColor="#d97706"
          labelPosition="left"
          shape="round"
          testID="round-radio"
        >
          Round
        </Radio>
        <Radio checked shape="square" testID="square-radio">
          Square
        </Radio>
      </>,
    ),
  )

  expect(screen.getByTestId('dot-radio-indicator').props.className).toContain('rounded-full')
  expect(screen.getByTestId('dot-radio-dot').props.className).toContain('h-tsuki-radio-dot')
  expect(screen.getByTestId('round-radio-indicator').props.className).toContain('rounded-full')
  expect(screen.getByTestId('round-radio-check-icon')).toBeTruthy()
  expect(screen.getByTestId('square-radio-indicator').props.className).toContain(
    'rounded-tsuki-radio',
  )
  expect(styleOf(screen.getByTestId('round-radio-indicator'))).toMatchObject({
    borderColor: '#d97706',
    backgroundColor: '#d97706',
  })
})

it('supports button variants, equal layout, theme tokens, slots, and root ref forwarding', async () => {
  const groupRef = createRef<ComponentRef<typeof View>>()
  const radioRef = createRef<ComponentRef<typeof Pressable>>()
  await render(
    <TsukiProvider scheme="light">
      <ConfigProvider theme={{ components: { Radio: { size: 24, dotSize: 12 } } }}>
        <Radio
          ref={radioRef}
          checked
          className="consumer-radio-root"
          classNames={{ root: 'consumer-root-slot', indicator: 'consumer-indicator-slot' }}
          styles={{ root: { opacity: 0.8 }, indicator: { borderRadius: 3 } }}
          style={{ opacity: 0.6 }}
          testID="styled-radio"
        >
          Styled radio
        </Radio>
        <RadioGroup
          ref={groupRef}
          buttonLayout="equal"
          buttonColumns={2}
          className="consumer-radio-group"
          options={[
            { value: 'one', label: 'One' },
            { value: 'two', label: 'Two' },
            { value: 'three', label: 'Three' },
          ]}
          variant="button"
          value="two"
          testID="equal-radio-group"
        />
      </ConfigProvider>
    </TsukiProvider>,
  )

  expect(radioRef.current).not.toBeNull()
  expect(groupRef.current).not.toBeNull()
  expect(screen.getByTestId('styled-radio').props.className).toContain('consumer-radio-root')
  expect(screen.getByTestId('styled-radio').props.className).toContain('consumer-root-slot')
  expect(screen.getByTestId('styled-radio-indicator').props.className).toContain(
    'consumer-indicator-slot',
  )
  expect(styleOf(screen.getByTestId('styled-radio'))).toMatchObject({ opacity: 0.6 })
  expect(styleOf(screen.getByTestId('styled-radio-indicator'))).toMatchObject({ borderRadius: 3 })
  expect(screen.getByTestId('equal-radio-group').props.className).toContain('consumer-radio-group')
  expect(screen.getByRole('radio', { name: 'Two' }).props.accessibilityState.selected).toBe(true)
  expect(screen.getByRole('radiogroup').props.accessibilityState.disabled).toBe(false)
})

it('keeps horizontal equal radio columns inside full-width rows', async () => {
  await render(
    <RadioGroup
      direction="horizontal"
      buttonLayout="equal"
      buttonColumns={3}
      variant="button"
      options={[
        { value: 'one', label: 'One' },
        { value: 'two', label: 'Two' },
        { value: 'three', label: 'Three' },
      ]}
      testID="horizontal-equal-radio-group"
    />,
  )

  const root = screen.getByTestId('horizontal-equal-radio-group')
  expect(root.props.className).toContain('flex-col')
  expect(root.props.className).toContain('w-full')
  const row = root.props.children[0]
  expect(row.props.className).toContain('w-full')
  expect(StyleSheet.flatten(row.props.style)).toMatchObject({ width: '100%', flexDirection: 'row' })
  for (const item of row.props.children) {
    expect(StyleSheet.flatten(item.props.style)).toMatchObject({ flex: 1, minWidth: 0 })
  }
})
