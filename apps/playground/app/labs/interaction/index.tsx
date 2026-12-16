import { useRouter } from 'expo-router'
import { Pressable, StyleSheet, View } from 'react-native'
import { Icon, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { LabScreen, LabSection } from '@/components/interaction-lab/common/lab-screen'
import { ValueDisplay } from '@/components/interaction-lab/common/value-display'
import { useInteractionLab } from '@/components/interaction-lab/interaction-lab-provider'

const labs = [
  {
    title: '动效',
    description: '时序、弹簧、衰减、预设、中断和动效策略。',
    path: '/labs/interaction/motion',
    testID: 'interaction-lab-motion',
  },
  {
    title: '按压交互',
    description: '原生按压事件、反馈模式和样式优先级。',
    path: '/labs/interaction/pressable',
    testID: 'interaction-lab-pressable',
  },
  {
    title: '手势',
    description: '拖动、滑动、阻尼、吸附和嵌套滚动。',
    path: '/labs/interaction/gesture',
    testID: 'interaction-lab-gesture',
  },
  {
    title: '浮层',
    description: 'Root 级堆叠、遮罩 / Content 独立过渡、主题、触摸和返回键。',
    path: '/labs/interaction/overlay',
    testID: 'interaction-lab-overlay',
  },
] as const

export default function InteractionLabIndex() {
  const router = useRouter()
  const { semantic: token } = useTsukiTheme()
  const { motion, setMotion } = useInteractionLab()
  const updateMotion = (override: Partial<typeof motion>) => setMotion({ ...motion, ...override })

  return (
    <LabScreen
      title="交互实验室"
      description="通过 Tsuki v2 原生动效、按压和手势运行时呈现交互预览。"
    >
      <LabSection title="实验项目">
        <View style={styles.links}>
          {labs.map((lab) => (
            <Pressable
              accessibilityRole="link"
              key={lab.testID}
              onPress={() => router.push(lab.path)}
              style={[
                styles.link,
                { backgroundColor: token.colorBackground, borderColor: token.colorBorder },
              ]}
              testID={lab.testID}
            >
              <View style={styles.linkText}>
                <Text style={styles.linkTitle}>{lab.title}</Text>
                <Text style={[styles.linkDescription, { color: token.colorMuted }]}>
                  {lab.description}
                </Text>
              </View>
              <Icon name="RightOutlined" size={18} color={token.colorPrimary} />
            </Pressable>
          ))}
        </View>
      </LabSection>
      <LabSection
        title="全局动效策略"
        description="这些设置适用于动效和按压交互实验，各实验也可以添加局部覆盖。"
      >
        <ValueDisplay label="动效" value={motion.enabled ? '已启用' : '已禁用'} />
        <ValueDisplay label="减少动态效果" value={motion.reducedMotion} />
        <ValueDisplay label="时长比例" value={motion.durationScale.toFixed(2) + '×'} />
        <View style={styles.policyRow}>
          <PolicyButton
            active={motion.enabled}
            label="开启"
            onPress={() => updateMotion({ enabled: true })}
            testID="motion-policy-enabled"
          />
          <PolicyButton
            active={!motion.enabled}
            label="关闭"
            onPress={() => updateMotion({ enabled: false })}
            testID="motion-policy-disabled"
          />
        </View>
        <View style={styles.policyRow}>
          {(['system', 'always', 'never'] as const).map((value) => (
            <PolicyButton
              active={motion.reducedMotion === value}
              key={value}
              label={value}
              onPress={() => updateMotion({ reducedMotion: value })}
              testID={'reduced-motion-' + value}
            />
          ))}
        </View>
        <View style={styles.policyRow}>
          {[0, 0.5, 1, 1.5].map((value) => (
            <PolicyButton
              active={motion.durationScale === value}
              key={value}
              label={value + '×'}
              onPress={() => updateMotion({ durationScale: value })}
              testID={'duration-scale-' + value}
            />
          ))}
        </View>
      </LabSection>
    </LabScreen>
  )
}

function PolicyButton({
  active,
  label,
  onPress,
  testID,
}: {
  active: boolean
  label: string
  onPress: () => void
  testID: string
}) {
  const { semantic: token } = useTsukiTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.policyButton,
        {
          backgroundColor: active ? token.colorPrimary : token.colorBackground,
          borderColor: active ? token.colorPrimary : token.colorBorder,
        },
      ]}
      testID={testID}
    >
      <Text
        style={[
          styles.policyLabel,
          { color: active ? token.colorPrimaryForeground : token.colorForeground },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  links: { gap: 10 },
  link: {
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  linkText: { flex: 1, gap: 3 },
  linkTitle: { fontSize: 15, lineHeight: 21, fontWeight: '700' },
  linkDescription: { fontSize: 12, lineHeight: 18 },
  policyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  policyButton: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
  },
  policyLabel: { fontSize: 12, lineHeight: 17, fontWeight: '600' },
})
