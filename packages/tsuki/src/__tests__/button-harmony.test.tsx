import { cleanup, render, screen } from '@testing-library/react-native'
import { Platform, StyleSheet } from 'react-native'
import { Button } from '..'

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
  await render(<Button testID="harmony-button">Harmony button</Button>)

  const harmonyButton = screen.getByTestId('harmony-button')
  expect(harmonyButton.props.className).toBeUndefined()
  expect(StyleSheet.flatten(harmonyButton.props.style)).toMatchObject({
    backgroundColor: '#165dff',
  })

  setPlatform('ios')
  await render(<Button testID="ios-button">Native button</Button>)

  const iosButton = screen.getByTestId('ios-button')
  expect(iosButton.props.className).toContain('bg-tsuki-primary')
})
