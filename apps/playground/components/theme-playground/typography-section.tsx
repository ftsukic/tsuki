import {
  Badge,
  Button,
  Input,
  Segmented,
  Tag,
  Text,
  useTsukiTheme,
} from '../../../../packages/tsuki/src'
import { StyleSheet, View } from 'react-native'
import { useDemoTheme } from '../demo-provider'
import type { FontFamilyPreset, FontScalePreset } from '../demo-provider'

const scaleOptions = [
  {
    label: (
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={{ fontSize: 12, textAlign: 'center' }}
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
        style={{ fontSize: 12, textAlign: 'center' }}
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
        style={{ fontSize: 12, textAlign: 'center' }}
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
        style={{ fontSize: 12, textAlign: 'center' }}
      >
        特大
      </Text>
    ),
    value: 'largest',
  },
] as const

const familyOptions = [
  {
    label: (
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={{ fontSize: 12, textAlign: 'center' }}
      >
        系统
      </Text>
    ),
    value: 'system',
  },
  {
    label: (
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={{ fontSize: 12, textAlign: 'center' }}
      >
        等宽
      </Text>
    ),
    value: 'monospace',
  },
  {
    label: (
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={{ fontSize: 12, textAlign: 'center' }}
      >
        衬线
      </Text>
    ),
    value: 'serif',
  },
] as const

export function TypographySection() {
  const theme = useTsukiTheme()
  const { fontScalePreset, setFontScalePreset, fontFamilyPreset, setFontFamilyPreset } =
    useDemoTheme()

  return (
    <View style={styles.section} testID="typography-section">
      <View style={styles.heading}>
        <Text style={styles.title}>字体排版</Text>
        <Text style={styles.description}>
          这些设置会应用于所有 v2 预览。平台预设在 iOS 上使用 1.06，在其他平台上使用 1.0。
        </Text>
      </View>
      <Text style={styles.label}>字号档位</Text>
      <Segmented
        block
        size="small"
        styles={{ option: { paddingHorizontal: 4 } }}
        value={fontScalePreset}
        options={scaleOptions}
        onChange={(value) => {
          if (scaleOptions.some((option) => option.value === value))
            setFontScalePreset(value as FontScalePreset)
        }}
      />
      <View style={styles.platformRow}>
        <Text style={styles.label}>平台字号预设</Text>
        <Button
          size="small"
          variant={fontScalePreset === 'platform' ? 'solid' : 'secondary'}
          onPress={() => setFontScalePreset('platform')}
        >
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
            iOS +6% · Android 默认 1.0
          </Text>
        </Button>
      </View>
      <Text style={styles.label}>字体族</Text>
      <Segmented
        block
        size="small"
        styles={{ option: { paddingHorizontal: 4 } }}
        value={fontFamilyPreset}
        options={familyOptions}
        onChange={(value) => {
          if (familyOptions.some((option) => option.value === value))
            setFontFamilyPreset(value as FontFamilyPreset)
        }}
      />
      <View
        style={[styles.resolved, { backgroundColor: theme.semantic.colorSurface }]}
        testID="typography-resolved-values"
      >
        <Text>字号比例（theme.typography.fontScale）：{theme.typography.fontScale}</Text>
        <Text>
          字体族（theme.typography.fontFamily）：{theme.typography.fontFamily ?? '默认系统字体'}
        </Text>
      </View>
      <View
        style={[styles.preview, { borderColor: theme.semantic.colorBorder }]}
        testID="typography-preview"
      >
        <Text variant="heading">标题样式：标题预览</Text>
        <Text variant="title">标题文字：标题文字</Text>
        <Text variant="body">正文样式：正文字号与字体预览</Text>
        <Text variant="caption">辅助文字：辅助文字</Text>
        <Button onPress={() => {}}>按钮预览</Button>
        <Input accessibilityLabel="字体排版输入预览" placeholder="输入框预览" />
        <View style={styles.tags}>
          <Tag>标签预览</Tag>
          <Badge count={3}>
            <Text>徽标预览</Text>
          </Badge>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  heading: { gap: 6 },
  title: { fontSize: 21, lineHeight: 28, fontWeight: '700' },
  description: { fontSize: 14, lineHeight: 21, opacity: 0.72 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  platformRow: { gap: 8, alignItems: 'flex-start' },
  resolved: { gap: 4, padding: 12, borderRadius: 10, backgroundColor: '#f2f3f5' },
  preview: { gap: 12, padding: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 16 },
})
