import { cleanup, render, screen } from '@testing-library/react-native'
import { Platform } from 'react-native'
import { Checkbox } from '..'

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
  await render(<Checkbox testID="harmony-checkbox">Harmony checkbox</Checkbox>)

  const harmonyCheckbox = screen.getByTestId('harmony-checkbox')
  expect(harmonyCheckbox.props.className).toContain('self-start')
  expect(screen.getByTestId('harmony-checkbox-indicator').props.className).toContain('border')

  setPlatform('ios')
  await render(<Checkbox testID="ios-checkbox">Native checkbox</Checkbox>)

  const iosCheckbox = screen.getByTestId('ios-checkbox')
  expect(iosCheckbox.props.className).toContain('flex-row')
  expect(screen.getByTestId('ios-checkbox-indicator').props.className).toContain(
    'border-tsuki-border',
  )
})
