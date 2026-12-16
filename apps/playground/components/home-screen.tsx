import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Icon, Segmented, Text, useTsukiTheme } from '@ftsukic/tsuki'
import fixtureManifest from '@/fixtures/manifest.json'
import { useDemoTheme } from './demo-provider'
import type { FontScalePreset } from './demo-provider'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'

const componentCount = fixtureManifest.entries.filter((item) => item.version === 'v2').length

const entries = [
  {
    title: '组件库',
    description: `浏览 ${componentCount} 个 v2 组件，查看示例与交互效果。`,
    pathname: '/components',
    testID: 'home-components',
  },
  {
    title: '主题演练场',
    description: '切换外观、字号与字体，体验语义主题和组件样式配置。',
    pathname: '/theme-playground',
    testID: 'home-theme-playground',
  },
  {
    title: '设计令牌',
    description: '浏览设计令牌，对比明暗主题并复制令牌名称。',
    pathname: '/design-tokens',
    testID: 'home-design-tokens',
  },
  {
    title: '交互实验室',
    description: '调试动效与按压反馈，探索原生手势和浮层行为。',
    pathname: '/labs/interaction',
    testID: 'home-interaction-lab',
  },
] as const

export default function HomeScreen() {
  const router = useRouter()
  const { semantic: token } = useTsukiTheme()
  const { mode, setMode, fontScalePreset, setFontScalePreset } = useDemoTheme()

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: token.colorBackground }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={[styles.logo, { backgroundColor: token.colorPrimary }]}>
            <Text style={[styles.logoText, { color: token.colorPrimaryForeground }]}>月</Text>
          </View>
          <View style={styles.brand}>
            <Text style={styles.wordmark}>TSUKI UI</Text>
            <Text style={[styles.subtitle, { color: token.colorMuted }]}>移动端界面组件库</Text>
          </View>
        </View>
        <View style={styles.intro}>
          <Text style={styles.title}>组件游乐场</Text>
          <Text style={[styles.description, { color: token.colorMuted }]}>
            体验组件示例、主题配置和设计令牌。
          </Text>
        </View>
        <View style={styles.appearance}>
          <Text style={styles.appearanceTitle}>外观模式</Text>
          <Segmented
            block
            value={mode}
            options={[
              { label: '跟随系统', value: 'system' },
              { label: '浅色', value: 'light' },
              { label: '深色', value: 'dark' },
            ]}
            onChange={(value) => {
              if (value === 'system' || value === 'light' || value === 'dark') setMode(value)
            }}
          />
        </View>
        <View style={styles.appearance}>
          <Text style={styles.appearanceTitle}>字号大小</Text>
          <Segmented
            block
            size="small"
            styles={{ option: { paddingHorizontal: 4 }, label: { fontSize: 12 } }}
            value={fontScalePreset}
            options={[
              {
                label: (
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                    style={{
                      color:
                        fontScalePreset === 'regular' ? token.colorForeground : token.colorMuted,
                      fontWeight: fontScalePreset === 'regular' ? '600' : '400',
                    }}
                  >
                    常规
                  </Text>
                ),
                value: 'regular',
              },
              {
                label: (
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                    style={{
                      color: fontScalePreset === 'large' ? token.colorForeground : token.colorMuted,
                      fontWeight: fontScalePreset === 'large' ? '600' : '400',
                    }}
                  >
                    放大
                  </Text>
                ),
                value: 'large',
              },
              {
                label: (
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                    style={{
                      color:
                        fontScalePreset === 'larger' ? token.colorForeground : token.colorMuted,
                      fontWeight: fontScalePreset === 'larger' ? '600' : '400',
                    }}
                  >
                    最大
                  </Text>
                ),
                value: 'larger',
              },
              {
                label: (
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                    style={{
                      color:
                        fontScalePreset === 'largest' ? token.colorForeground : token.colorMuted,
                      fontWeight: fontScalePreset === 'largest' ? '600' : '400',
                    }}
                  >
                    特大
                  </Text>
                ),
                value: 'largest',
              },
            ]}
            onChange={(value) => {
              if (
                value === 'regular' ||
                value === 'large' ||
                value === 'larger' ||
                value === 'largest'
              ) {
                setFontScalePreset(value as FontScalePreset)
              }
            }}
          />
        </View>
        <View style={styles.navigation}>
          {entries.map((entry) => (
            <Pressable
              key={entry.testID}
              accessibilityRole="link"
              onPress={() => router.push(entry.pathname)}
              style={[
                styles.entry,
                { backgroundColor: token.colorSurface, borderColor: token.colorBorder },
              ]}
              testID={entry.testID}
            >
              <View style={styles.entryText}>
                <Text style={styles.entryTitle}>{entry.title}</Text>
                <Text style={[styles.entryDescription, { color: token.colorMuted }]}>
                  {entry.description}
                </Text>
              </View>
              <Icon name="RightOutlined" size={20} color={token.colorPrimary} />
            </Pressable>
          ))}
        </View>
        <Text style={[styles.footer, { color: token.colorMuted }]}>© Tsuki · 为原生体验而设计</Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 20, gap: 26 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 12 },
  logo: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 24, lineHeight: 32, fontWeight: '600' },
  brand: { gap: 2 },
  wordmark: { fontSize: 17, lineHeight: 24, fontWeight: '800', letterSpacing: 3 },
  subtitle: { fontSize: 13, lineHeight: 18 },
  intro: { gap: 6 },
  title: { fontSize: 36, lineHeight: 44, fontWeight: '700' },
  description: { fontSize: 15, lineHeight: 22 },
  appearance: { gap: 10 },
  appearanceTitle: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  navigation: { gap: 12 },
  entry: {
    minHeight: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    padding: 18,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  entryText: { flex: 1, gap: 6 },
  entryTitle: { fontSize: 19, lineHeight: 26, fontWeight: '700' },
  entryDescription: { fontSize: 13, lineHeight: 20 },
  footer: { textAlign: 'center', fontSize: 12, lineHeight: 18, paddingVertical: 8 },
})
