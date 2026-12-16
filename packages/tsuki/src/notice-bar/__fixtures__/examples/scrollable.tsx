/**
 * @title 滚动与换行
 * @description 展示强制滚动消息，以及启用换行的多行通知。
 */
import { NoticeBar } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Scrollable() {
  return (
    <View style={{ gap: 12 }}>
      <NoticeBar
        scrollable
        speed={60}
        delay={1000}
        text="计划维护：今晚 22:00 至 23:30，工作区将设为只读。"
      />
      <NoticeBar wrapable tone="info" text="未强制滚动时，较长的消息可以换行显示。" />
    </View>
  )
}
