import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { Input } from '..'
import { getIconDefinition } from '../../icon/icon-definitions'

it('clears a controlled value through onChangeText and onClear', async () => {
  const onChangeText = jest.fn()
  const onClear = jest.fn()

  function ControlledInput() {
    const [value, setValue] = useState('Ada')
    return (
      <Input
        testID="controlled"
        value={value}
        allowClear
        onChangeText={(nextValue) => {
          onChangeText(nextValue)
          setValue(nextValue)
        }}
        onClear={onClear}
      />
    )
  }

  await render(<ControlledInput />)
  fireEvent.press(screen.getByTestId('controlled-clear'))

  await waitFor(() => expect(screen.getByTestId('controlled').props.value).toBe(''))
  expect(onChangeText).toHaveBeenCalledWith('')
  expect(onClear).toHaveBeenCalledTimes(1)
})

it('clears an uncontrolled default value and removes the clear action', async () => {
  const onChangeText = jest.fn()
  const onClear = jest.fn()
  await render(
    <Input
      testID="uncontrolled"
      defaultValue="Ada"
      allowClear
      multiline
      onChangeText={onChangeText}
      onClear={onClear}
    />,
  )

  fireEvent.press(screen.getByTestId('uncontrolled-clear'))

  await waitFor(() => expect(screen.getByTestId('uncontrolled').props.value).toBe(''))
  expect(onChangeText).toHaveBeenCalledWith('')
  expect(onClear).toHaveBeenCalledTimes(1)
  expect(screen.queryByTestId('uncontrolled-clear')).toBeNull()
})

it('hides the clear action for disabled, read-only, non-editable, and empty inputs', async () => {
  await render(
    <>
      <Input testID="disabled" defaultValue="Ada" allowClear disabled />
      <Input testID="readonly" defaultValue="Ada" allowClear readOnly />
      <Input testID="non-editable" defaultValue="Ada" allowClear editable={false} />
      <Input testID="empty" allowClear />
    </>,
  )

  expect(screen.queryByTestId('disabled-clear')).toBeNull()
  expect(screen.queryByTestId('readonly-clear')).toBeNull()
  expect(screen.queryByTestId('non-editable-clear')).toBeNull()
  expect(screen.queryByTestId('empty-clear')).toBeNull()
})

it('renders a custom clear icon and applies its semantic slot styles', async () => {
  await render(
    <Input
      testID="custom"
      defaultValue="Ada"
      allowClear={{ clearIcon: <Text testID="custom-clear-icon">×</Text> }}
      classNames={{ clear: 'bg-red-500' }}
      styles={{ clear: { marginLeft: 12 } }}
    />,
  )

  const clear = screen.getByTestId('custom-clear')
  expect(screen.getByTestId('custom-clear-icon')).toBeTruthy()
  expect(clear.props.accessibilityRole).toBe('button')
  expect(clear.props.accessibilityLabel).toBe('清除输入')
  expect(clear.props.className).toContain('bg-red-500')
  expect(StyleSheet.flatten(clear.props.style)).toMatchObject({ marginLeft: 12 })
})

it('uses the filled circle clear icon by default', async () => {
  await render(<Input testID="default" defaultValue="Ada" allowClear />)

  expect(screen.getByTestId('default-clear')).toBeTruthy()
  expect(screen.getByTestId('default-clear-icon')).toBeTruthy()
  expect(getIconDefinition('CloseCircleFilled')).toBeDefined()
})

it('renders the clear action alongside the suffix', async () => {
  await render(
    <Input
      testID="suffix"
      defaultValue="Ada"
      allowClear
      suffix={<Text testID="suffix-content">Suffix</Text>}
    />,
  )

  expect(screen.getByTestId('suffix-clear')).toBeTruthy()
  expect(screen.getByTestId('suffix-content')).toBeTruthy()
})
