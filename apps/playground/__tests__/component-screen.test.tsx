import { cleanup, render, screen } from '@testing-library/react-native'
import { PortalProvider } from 'react-native-teleport'
import { View } from 'react-native'
import ComponentScreen from '../app/components/[id]'
import { TsukiProvider } from '@ftsukic/tsuki'
import type { TestInstance } from 'test-renderer'

let mockFocused = true
let mockComponentId = 'floating-bubble'

jest.mock(
  'expo-router',
  () => ({
    useRouter: () => ({ back: jest.fn() }),
    useIsFocused: () => mockFocused,
    useLocalSearchParams: () => ({ id: mockComponentId }),
    Link: jest.requireActual('react-native').Text,
  }),
  { virtual: true },
)
jest.mock('../components/v2-preview', () => ({
  V2Preview: jest.requireActual('react-native').View,
}))
jest.mock(
  'react-native-keyboard-controller',
  () => ({ KeyboardToolbar: Object.assign(() => null, { Done: () => null }) }),
  { virtual: true },
)
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context')
  const { View } = jest.requireActual('react-native')
  return { ...actual, SafeAreaProvider: View, SafeAreaView: View }
})
jest.mock('../fixtures/catalog', () => {
  const React = jest.requireActual('react')
  const { Text } = jest.requireActual('react-native')
  const { FloatingBubble, FloatingPanel } = jest.requireActual('@ftsukic/tsuki')
  return {
    componentCatalog: [
      {
        version: 'v2',
        component: 'floating-bubble',
        id: 'floating-bubble-v2',
        title: 'FloatingBubble 悬浮气泡',
        Component: () => React.createElement(FloatingBubble, { testID: 'page-preview' }),
      },
      {
        version: 'v2',
        component: 'floating-panel',
        id: 'floating-panel-v2',
        title: 'FloatingPanel 浮动面板',
        Component: () =>
          React.createElement(
            FloatingPanel,
            { testID: 'page-preview' },
            React.createElement(Text, null, 'panel'),
          ),
      },
      {
        version: 'v2',
        component: 'button',
        id: 'button-v2',
        title: 'Button 按钮',
        Component: () => React.createElement(Text, { testID: 'ordinary-preview' }, 'button'),
      },
    ],
  }
})

function isInsidePage(node: TestInstance) {
  let parent = node.parent
  while (parent) {
    if (parent.props.testID === 'route-boundary') return true
    parent = parent.parent
  }
  return false
}

function App({ showPage = true }: { showPage?: boolean }) {
  return (
    <PortalProvider>
      <TsukiProvider theme={{ motion: { enabled: false } }}>
        <View testID="route-boundary" style={{ flex: 1 }}>
          {showPage ? <ComponentScreen /> : null}
        </View>
      </TsukiProvider>
    </PortalProvider>
  )
}

afterEach(async () => {
  await cleanup()
  mockFocused = true
  mockComponentId = 'floating-bubble'
})

it.each(['floating-bubble-v2', 'floating-panel-v2'])(
  'renders %s through the Teleport provider',
  async (id) => {
    mockComponentId = id
    await render(<App />)
    expect(isInsidePage(screen.getByTestId('page-preview', { includeHiddenElements: true }))).toBe(
      true,
    )
  },
)

it('keeps ordinary previews mounted when the page loses focus', async () => {
  mockComponentId = 'button-v2'
  const view = await render(<App />)
  mockFocused = false
  await view.rerender(<App />)
  expect(screen.getByTestId('ordinary-preview')).toBeTruthy()
})
