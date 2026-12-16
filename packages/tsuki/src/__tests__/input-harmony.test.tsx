import { cleanup, render, screen } from '@testing-library/react-native'
import { Platform, StyleSheet, TextInput } from 'react-native'
import { Input, TsukiProvider } from '..'

const originalPlatformDescriptor = Object.getOwnPropertyDescriptor(Platform, 'OS')

function setPlatform(os: string) {
  Object.defineProperty(Platform, 'OS', {
    configurable: true,
    enumerable: originalPlatformDescriptor?.enumerable ?? true,
    writable: true,
    value: os,
  })
}

afterEach(async () => {
  await cleanup()
  if (originalPlatformDescriptor) {
    Object.defineProperty(Platform, 'OS', originalPlatformDescriptor)
  } else {
    Reflect.deleteProperty(Platform, 'OS')
  }
})

it('resolves className into style on HarmonyOS and keeps className elsewhere', async () => {
  setPlatform('harmony')
  await render(<Input testID="harmony-input" accessibilityLabel="Harmony input" />)

  const harmonyInput = screen.getByTestId('harmony-input')
  expect(harmonyInput.props.className).toBeUndefined()
  expect(StyleSheet.flatten(harmonyInput.props.style)).toMatchObject({ color: '#1D2129' })

  setPlatform('ios')
  await render(
    <TsukiProvider theme={{ singleLineTextInput: { Component: TextInput, mode: 'rn-text-input' } }}>
      <Input testID="ios-input" accessibilityLabel="Native input" />
    </TsukiProvider>,
  )

  expect(screen.getByTestId('ios-input').props.className).toContain('text-tsuki-foreground')
})
