const React = require('react')

const passthrough = ({ children }) => React.createElement(React.Fragment, null, children)
const Stack = passthrough
Stack.Screen = () => null

module.exports = {
  DarkTheme: { colors: {} },
  DefaultTheme: { colors: {} },
  Link: passthrough,
  Stack,
  ThemeProvider: passthrough,
  useIsFocused: () => true,
  useLocalSearchParams: () => ({}),
  usePathname: () => '/',
  useRouter: () => ({ back() {}, push() {}, replace() {} }),
  useSegments: () => [],
}
