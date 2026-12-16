import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router'
import { Stack } from 'expo-router/stack'
import { StatusBar, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { useTsukiTheme } from '@ftsukic/tsuki'
import { DemoProvider, useDemoTheme } from '@/components/demo-provider'

export const unstable_settings = { initialRouteName: 'index' }

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <DemoProvider>
        <DemoStack />
      </DemoProvider>
    </GestureHandlerRootView>
  )
}

function DemoStack() {
  const theme = useTsukiTheme()
  const { dark } = useDemoTheme()
  const baseTheme = dark ? DarkTheme : DefaultTheme
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: theme.semantic.colorPrimary,
      background: theme.semantic.colorBackground,
      card: theme.semantic.colorSurface,
      text: theme.semantic.colorForeground,
      border: theme.semantic.colorBorder,
      notification: theme.semantic.colorDanger,
    },
  }
  return (
    <ThemeProvider value={navigationTheme}>
      <View style={{ flex: 1, backgroundColor: theme.semantic.colorBackground }}>
        <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.semantic.colorBackground },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="components/index" />
          <Stack.Screen name="components/[id]" />
          <Stack.Screen name="theme-playground" />
          <Stack.Screen name="design-tokens" />
          <Stack.Screen name="labs/interaction" options={{ headerShown: false }} />
        </Stack>
      </View>
    </ThemeProvider>
  )
}
