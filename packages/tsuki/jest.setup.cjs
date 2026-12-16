jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'))
jest.mock('react-native-ime-text-input', () => {
  const React = require('react')
  const { TextInput } = require('react-native')
  const ImeTextInputMock = React.forwardRef((props, ref) =>
    React.createElement(TextInput, { ...props, ref, nativeID: 'ime-text-input-mock' }),
  )
  ImeTextInputMock.displayName = 'ImeTextInputMock'
  return { TextInput: ImeTextInputMock }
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
    withDecay: jest.fn(actual.withDecay),
    // Controlled timing spies return numeric endpoints. Keep loop consumers
    // compatible with those endpoints while real animation objects use Reanimated.
    withRepeat: jest.fn((animation, ...args) =>
      animation && (typeof animation === 'object' || typeof animation === 'function')
        ? actual.withRepeat(animation, ...args)
        : (animation ?? 0),
    ),
  }
})
require('react-native-reanimated').setUpTests()
