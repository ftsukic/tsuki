import { cleanup, render, screen } from '@testing-library/react-native'
import { Platform } from 'react-native'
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

it('passes NativeWind classes through on HarmonyOS', async () => {
  setPlatform('harmony')
  await render(
    <Button className="bg-emerald-500" testID="harmony-button">
      Harmony button
    </Button>,
  )

  const harmonyButton = screen.getByTestId('harmony-button')
  expect(harmonyButton.props.className).toContain('bg-emerald-500')

  setPlatform('ios')
  await render(<Button testID="ios-button">Native button</Button>)

  const iosButton = screen.getByTestId('ios-button')
  expect(iosButton.props.className).toContain('bg-tsuki-primary')
})
