jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'))
jest.mock('expo-router', () => {
  const React = require('react')
  const passthrough = ({ children }) => React.createElement(React.Fragment, null, children)
  const Stack = passthrough
  Stack.Screen = () => null

  return {
    DarkTheme: { colors: {} },
    DefaultTheme: { colors: {} },
    Link: passthrough,
    Stack,
    ThemeProvider: passthrough,
    useLocalSearchParams: () => ({}),
    usePathname: () => '/',
    useRouter: () => ({ back: jest.fn(), push: jest.fn(), replace: jest.fn() }),
    useSegments: () => [],
  }
})
jest.mock('react-native-safe-area-context', () => {
  const React = require('react')
  const { View } = require('react-native')
  const defaultInsets = { top: 0, right: 0, bottom: 0, left: 0 }
  const SafeAreaInsetsContext = React.createContext(defaultInsets)
  const SafeAreaProvider = ({ children, initialMetrics }) =>
    React.createElement(
      SafeAreaInsetsContext.Provider,
      { value: initialMetrics?.insets ?? defaultInsets },
      children,
    )
  const SafeAreaView = ({ children, ...props }) => React.createElement(View, props, children)

  return {
    SafeAreaInsetsContext,
    SafeAreaProvider,
    SafeAreaView,
    useSafeAreaInsets: () => React.useContext(SafeAreaInsetsContext),
  }
})
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated')
  actual.configureReanimatedLogger({ level: 'warn', strict: false })

  return {
    __esModule: true,
    ...actual,
    createAnimatedComponent: (Component) => Component,
    useAnimatedStyle: jest.fn((updater) => updater()),
    withTiming: jest.fn(actual.withTiming),
    withSpring: jest.fn(actual.withSpring),
    withRepeat: jest.fn((animation, ...args) =>
      animation && (typeof animation === 'object' || typeof animation === 'function')
        ? actual.withRepeat(animation, ...args)
        : (animation ?? 0),
    ),
  }
})
require('react-native-reanimated').setUpTests()
