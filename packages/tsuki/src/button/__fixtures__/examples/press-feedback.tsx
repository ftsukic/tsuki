/**
 * @title 按压反馈
 * @description 比较缩放、透明度、覆盖层和禁用按压反馈。
 */
import { Button } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PressFeedbackExample() {
  return (
    <View style={{ gap: 8 }}>
      <Button pressFeedback="scale">缩放（默认）</Button>
      <Button pressFeedback="opacity">透明度</Button>
      <Button pressFeedback="overlay" variant="outlined">
        Overlay
      </Button>
      <Button pressFeedback="none" variant="ghost">
        None
      </Button>
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center', paddingVertical: 4 }}>
        <Button variant="link">链接（默认透明度反馈）</Button>
        <Button variant="link" pressFeedback="none">
          Link (None)
        </Button>
      </View>
    </View>
  )
}
