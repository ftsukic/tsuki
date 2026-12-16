import { Pressable, StyleSheet } from 'react-native'
import { Text, useTsukiTheme } from '@ftsukic/tsuki'

export function ResetButton({ onPress, label = '重置' }: { onPress: () => void; label?: string }) {
  const { semantic: token } = useTsukiTheme()

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.button, { backgroundColor: token.colorPrimary }]}
    >
      <Text style={[styles.label, { color: token.colorPrimaryForeground }]}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 13,
  },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
})
