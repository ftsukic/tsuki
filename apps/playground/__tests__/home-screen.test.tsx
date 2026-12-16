/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { TsukiProvider } from '@ftsukic/tsuki'
import HomeScreen from '../components/home-screen'

const mockPush = jest.fn()
const mockSetFontScalePreset = jest.fn()

jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }), { virtual: true })
jest.mock('../components/demo-provider', () => ({
  useDemoTheme: () => ({
    mode: 'system',
    dark: false,
    setMode: jest.fn(),
    fontScalePreset: 'regular',
    setFontScalePreset: mockSetFontScalePreset,
  }),
}))
jest.mock('../fixtures/manifest.json', () => ({
  entries: Array.from({ length: 50 }, () => ({ version: 'v2' })),
}))
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native')
  return { SafeAreaView: View }
})

afterEach(async () => {
  await cleanup()
  mockPush.mockClear()
  mockSetFontScalePreset.mockClear()
})

it('shows the catalog entry counts and four top-level destinations', async () => {
  await render(
    <TsukiProvider>
      <HomeScreen />
    </TsukiProvider>,
  )

  expect(screen.getByTestId('home-components')).toBeTruthy()
  expect(screen.getByTestId('home-theme-playground')).toBeTruthy()
  expect(screen.getByTestId('home-design-tokens')).toBeTruthy()
  expect(screen.getByTestId('home-interaction-lab')).toBeTruthy()
  expect(screen.getByText('浏览 50 个 v2 组件，查看示例与交互效果。')).toBeTruthy()
  expect(screen.getByText('外观模式')).toBeTruthy()
  expect(screen.getByText('字号大小')).toBeTruthy()
})

it('navigates to the four Chinese-named destinations', async () => {
  await render(
    <TsukiProvider>
      <HomeScreen />
    </TsukiProvider>,
  )

  await fireEvent.press(screen.getByTestId('home-components'))
  await fireEvent.press(screen.getByTestId('home-theme-playground'))
  await fireEvent.press(screen.getByTestId('home-design-tokens'))
  await fireEvent.press(screen.getByTestId('home-interaction-lab'))

  expect(mockPush.mock.calls).toEqual([
    ['/components'],
    ['/theme-playground'],
    ['/design-tokens'],
    ['/labs/interaction'],
  ])
})

it('provides a home-screen shortcut for the larger typography preset', async () => {
  await render(
    <TsukiProvider>
      <HomeScreen />
    </TsukiProvider>,
  )

  await fireEvent.press(screen.getByText('特大'))
  expect(mockSetFontScalePreset).toHaveBeenCalledWith('largest')
})
