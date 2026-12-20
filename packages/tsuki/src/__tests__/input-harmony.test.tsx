import { cleanup, render, screen } from '@testing-library/react-native'
import { Platform, TextInput } from 'react-native'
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

it('passes NativeWind classes through on HarmonyOS', async () => {
  setPlatform('harmony')
  await render(<Input testID="harmony-input" accessibilityLabel="Harmony input" />)

  const harmonyInput = screen.getByTestId('harmony-input')
  expect(harmonyInput.props.className).toContain('text-tsuki-foreground')
  expect(harmonyInput.parent?.props.className).toContain('bg-tsuki-surface')

  setPlatform('ios')
  await render(
    <TsukiProvider theme={{ singleLineTextInput: { Component: TextInput, mode: 'rn-text-input' } }}>
      <Input testID="ios-input" accessibilityLabel="Native input" />
    </TsukiProvider>,
  )

  expect(screen.getByTestId('ios-input').props.className).toContain('text-tsuki-foreground')
})
