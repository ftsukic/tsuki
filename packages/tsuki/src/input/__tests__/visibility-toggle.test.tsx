import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { Input } from '..'
import { getIconDefinition } from '../../icon/icon-definitions'

it('toggles secure text entry in uncontrolled mode and renders the matching icon', async () => {
  await render(<Input testID="password" visibilityToggle defaultValue="secret" />)
  const toggle = screen.getByTestId('password-visibility-toggle')

  expect(screen.getByTestId('password').props.secureTextEntry).toBe(true)
  expect(toggle.props.accessibilityLabel).toBe('显示密码')
  expect(screen.getByTestId('password-visibility-icon')).toBeTruthy()
  expect(getIconDefinition('EyeInvisibleOutlined')).toBeDefined()

  fireEvent.press(toggle)
  await waitFor(() => expect(screen.getByTestId('password').props.secureTextEntry).toBe(false))
  expect(screen.getByTestId('password-visibility-toggle').props.accessibilityLabel).toBe('隐藏密码')
  expect(screen.getByTestId('password-visibility-icon')).toBeTruthy()
  expect(getIconDefinition('EyeOutlined')).toBeDefined()
})

it('supports controlled visibility and reports visibility changes', async () => {
  const onVisibleChange = jest.fn()

  function ControlledPassword() {
    const [visible, setVisible] = useState(false)
    return (
      <Input
        testID="controlled-password"
        secureTextEntry={false}
        visibilityToggle={{
          visible,
          onVisibleChange: (nextVisible) => {
            onVisibleChange(nextVisible)
            setVisible(nextVisible)
          },
        }}
      />
    )
  }

  await render(<ControlledPassword />)
  expect(screen.getByTestId('controlled-password').props.secureTextEntry).toBe(true)
  fireEvent.press(screen.getByTestId('controlled-password-visibility-toggle'))

  await waitFor(() =>
    expect(screen.getByTestId('controlled-password').props.secureTextEntry).toBe(false),
  )
  expect(onVisibleChange).toHaveBeenCalledWith(true)
})

it('supports iconRender and semantic visibility toggle styles', async () => {
  await render(
    <Input
      testID="custom-password"
      visibilityToggle={{
        iconRender: (visible) => <Text testID="password-icon">{visible ? 'Hide' : 'Show'}</Text>,
      }}
      classNames={{ visibilityToggle: 'bg-red-500' }}
      styles={{ visibilityToggle: { marginLeft: 12 } }}
    />,
  )

  const toggle = screen.getByTestId('custom-password-visibility-toggle')
  expect(screen.getByTestId('password-icon').props.children).toBe('Show')
  expect(toggle.props.className).toContain('bg-red-500')
  expect(toggle.props.style).toMatchObject({ marginLeft: 12 })
  fireEvent.press(toggle)
  await waitFor(() => expect(screen.getByTestId('password-icon').props.children).toBe('Hide'))
})

it('keeps visibility unchanged and disables the action when disabled or read-only', async () => {
  await render(
    <>
      <Input testID="disabled-password" visibilityToggle disabled />
      <Input testID="readonly-password" visibilityToggle readOnly />
    </>,
  )

  const disabledToggle = screen.getByTestId('disabled-password-visibility-toggle')
  const readonlyToggle = screen.getByTestId('readonly-password-visibility-toggle')
  expect(disabledToggle.props.accessibilityState.disabled).toBe(true)
  expect(readonlyToggle.props.accessibilityState.disabled).toBe(true)

  fireEvent.press(disabledToggle)
  fireEvent.press(readonlyToggle)
  expect(screen.getByTestId('disabled-password').props.secureTextEntry).toBe(true)
  expect(screen.getByTestId('readonly-password').props.secureTextEntry).toBe(true)
})
