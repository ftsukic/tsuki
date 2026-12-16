import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Text } from '@ftsukic/tsuki'
import { ConfigProvider, TsukiProvider } from '@tsuki-v2/theme'
import { useTsukiTheme } from '@tsuki-v2/theme/theme'
import { useOverlayRuntime } from '@tsuki-v2/overlay/use-overlay-runtime'
import { LabSection } from '@/components/interaction-lab/common/lab-screen'
import { useDemoTheme } from '@/components/demo-provider'

export function OverlayThemeLab() {
  const { mode, setMode } = useDemoTheme()
  const { theme: rootTheme, mount: mountRoot, unmount: unmountRoot } = useOverlayRuntime('root')
  const [rootId, setRootId] = useState<number | null>(null)

  useEffect(
    () => () => {
      if (rootId !== null) unmountRoot(rootId)
    },
    [rootId, unmountRoot],
  )

  const openRootTheme = () => {
    if (rootId !== null) return
    let id = 0
    const close = () => {
      unmountRoot(id)
      setRootId(null)
    }
    id = mountRoot({
      content: <ThemeCard scope="Application root theme" onClose={close} />,
      backBehavior: 'consume',
    })
    setRootId(id)
  }

  const closeRootTheme = () => {
    if (rootId === null) return
    unmountRoot(rootId)
    setRootId(null)
  }

  return (
    <>
      <LabSection
        title="应用根主题"
        description="此条目使用应用根节点主题，即使当前页面也配置了局部动效策略。"
      >
        <Text selectable>解析后的外观模式：{rootTheme.scheme}</Text>
        <Text selectable>主色：{rootTheme.semantic.colorPrimary}</Text>
        <View style={styles.actions}>
          <Action
            label={`设置应用浅色主题（当前模式：${mode}）`}
            onPress={() => setMode('light')}
            testID="overlay-theme-light"
          />
          <Action
            label="设置应用深色模式"
            onPress={() => setMode('dark')}
            testID="overlay-theme-dark"
          />
          <Action
            label="跟随系统"
            onPress={() => setMode('system')}
            testID="overlay-theme-system"
          />
          {rootId === null ? (
            <Action
              label="打开根主题浮层"
              onPress={openRootTheme}
              testID="overlay-theme-open-root"
            />
          ) : (
            <Action
              label="关闭根主题浮层"
              onPress={closeRootTheme}
              testID="overlay-theme-close-root"
            />
          )}
        </View>
      </LabSection>
      <ConfigThemeSection />
      <ProviderThemeSection scheme="light" />
      <ProviderThemeSection scheme="dark" />
    </>
  )
}

function ConfigThemeSection() {
  const [tone, setTone] = useState<'blue' | 'rose'>('blue')
  const config = {
    semantic: { colorPrimary: tone === 'blue' ? '#2563eb' : '#e11d48' },
  }

  return (
    <LabSection
      title="嵌套配置提供器"
      description="打开条目后更改此配置提供器，浮层内容应同步采用新主题。"
    >
      <ConfigProvider theme={config}>
        <ThemeScopeActions scope="配置提供器主题" testID="overlay-theme-config" />
      </ConfigProvider>
      <View style={styles.actions}>
        <Action
          label="配置主色：蓝色"
          onPress={() => setTone('blue')}
          testID="overlay-theme-config-blue"
        />
        <Action
          label="配置主色：玫红"
          onPress={() => setTone('rose')}
          testID="overlay-theme-config-rose"
        />
      </View>
    </LabSection>
  )
}

function ProviderThemeSection({ scheme }: { scheme: 'light' | 'dark' }) {
  return (
    <LabSection
      title={`嵌套主题作用域：${scheme === 'light' ? '浅色' : '深色'}`}
      description="浅色和深色作用域分别使用根节点浮层条目，并保留各自解析后的主题。"
    >
      <TsukiProvider scheme={scheme}>
        <ThemeScopeActions
          scope={`${scheme === 'light' ? '浅色' : '深色'}嵌套主题`}
          testID={`overlay-theme-${scheme}-provider`}
        />
      </TsukiProvider>
    </LabSection>
  )
}

function ThemeScopeActions({ scope, testID }: { scope: string; testID: string }) {
  const { mount, unmount } = useOverlayRuntime()
  const [id, setId] = useState<number | null>(null)

  useEffect(
    () => () => {
      if (id !== null) unmount(id)
    },
    [id, unmount],
  )

  const open = () => {
    if (id !== null) return
    let entryId = 0
    const close = () => {
      unmount(entryId)
      setId(null)
    }
    entryId = mount({
      content: <ThemeCard scope={scope} onClose={close} />,
      backBehavior: 'consume',
    })
    setId(entryId)
  }

  return (
    <View style={styles.actions}>
      <Action
        label={id === null ? `打开${scope}浮层` : `浮层条目 ${id} 已挂载`}
        onPress={open}
        testID={testID + '-open'}
      />
      {id !== null ? (
        <Action
          label="关闭浮层"
          onPress={() => {
            unmount(id)
            setId(null)
          }}
          testID={testID + '-close'}
        />
      ) : null}
    </View>
  )
}

function ThemeCard({ scope, onClose }: { scope: string; onClose: () => void }) {
  const theme = useTsukiTheme()
  return (
    <View pointerEvents="box-none" style={styles.layer}>
      <View
        style={[
          styles.themeCard,
          {
            backgroundColor: theme.semantic.colorSurface,
            borderColor: theme.semantic.colorPrimary,
          },
        ]}
        testID="overlay-theme-card"
      >
        <Text style={[styles.cardTitle, { color: theme.semantic.colorForeground }]}>{scope}</Text>
        <Text selectable style={{ color: theme.semantic.colorForeground }}>
          外观模式：{theme.scheme}
        </Text>
        <Text selectable style={{ color: theme.semantic.colorForeground }}>
          主色：{theme.semantic.colorPrimary}
        </Text>
        <Text selectable style={{ color: theme.semantic.colorForeground }}>
          背景色：{theme.semantic.colorBackground}
        </Text>
        <Action label="关闭" onPress={onClose} testID="overlay-theme-card-close" />
      </View>
    </View>
  )
}

function Action({
  label,
  onPress,
  testID,
}: {
  label: string
  onPress: () => void
  testID: string
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.action} testID={testID}>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  layer: { ...StyleSheet.absoluteFill, justifyContent: 'center', alignItems: 'center' },
  themeCard: {
    width: '84%',
    maxWidth: 360,
    gap: 10,
    padding: 18,
    borderWidth: 2,
    borderRadius: 18,
    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.24)',
  },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  action: {
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#334155',
  },
  actionLabel: { fontSize: 13, fontWeight: '600', color: '#ffffff' },
})
