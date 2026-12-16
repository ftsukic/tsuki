import { Link, useIsFocused, useLocalSearchParams } from 'expo-router'
import { Keyboard, Platform, StyleSheet, View } from 'react-native'
import { useEffect, useState } from 'react'
import { KeyboardToolbar } from 'react-native-keyboard-controller'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Portal, PortalHost } from 'react-native-teleport'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'
import { componentCatalog } from '@/fixtures/catalog'
import { PlaygroundScreen } from '@/components/playground-screen'
import { V2Preview } from '@/components/v2-preview'

const TOOLBAR_COMPONENTS = new Set(['input', 'dialog', 'popup', 'portal'])
const PAGE_PORTAL_COMPONENTS = new Set(['floating-panel', 'floating-bubble'])

export default function ComponentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const isFocused = useIsFocused()
  const theme = useTsukiTheme()
  const [keyboardVisible, setKeyboardVisible] = useState(Keyboard.isVisible())

  useEffect(() => {
    const subscriptions = [
      Keyboard.addListener('keyboardWillShow', () => setKeyboardVisible(true)),
      Keyboard.addListener('keyboardWillHide', () => setKeyboardVisible(false)),
    ]
    return () => subscriptions.forEach((subscription) => subscription.remove())
  }, [])

  const fixture = componentCatalog.find((entry) => entry.id === id)
  if (!fixture) {
    return (
      <PlaygroundScreen title="未找到组件">
        <View style={styles.missing}>
          <Text>该组件不存在。</Text>
          <Link href="/components">返回组件列表</Link>
        </View>
      </PlaygroundScreen>
    )
  }

  const Preview = fixture.Component
  const hasToolbar = Platform.OS === 'ios' && isFocused && TOOLBAR_COMPONENTS.has(fixture.component)
  const hasPagePortal = PAGE_PORTAL_COMPONENTS.has(fixture.component)
  const content = (
    <V2Preview>
      <Preview key={fixture.id} />
    </V2Preview>
  )
  const preview = (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={{ flex: 1, backgroundColor: theme.semantic.colorBackground }}
    >
      {(!hasPagePortal || isFocused) && content}
      {hasToolbar && keyboardVisible ? (
        <Portal hostName="root">
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { zIndex: 10000 }]}>
            <KeyboardToolbar>
              <KeyboardToolbar.Prev />
              <KeyboardToolbar.Next />
              <KeyboardToolbar.Done text="完成" />
            </KeyboardToolbar>
          </View>
        </Portal>
      ) : null}
    </SafeAreaView>
  )

  if (!hasPagePortal) {
    return <PlaygroundScreen title={fixture.title}>{preview}</PlaygroundScreen>
  }

  const pageScopedPreview =
    fixture.component === 'floating-panel' ? (
      <View style={{ flex: 1 }}>
        {preview}
        <PortalHost name="floating-panel-tabs" style={StyleSheet.absoluteFill} />
      </View>
    ) : (
      preview
    )

  return (
    <PlaygroundScreen title={fixture.title}>
      {isFocused ? pageScopedPreview : null}
    </PlaygroundScreen>
  )
}

const styles = StyleSheet.create({ missing: { flex: 1, padding: 24, gap: 16 } })
