/**
 * @title 语义色
 * @description 在浅色和深色背景上对比警告、危险、信息和成功通知。
 */
import { NoticeBar } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Tones() {
  return (
    <View style={{ gap: 12 }}>
      <NoticeBar tone="warning" text="警告：存储空间不足。" />
      <NoticeBar tone="danger" text="危险：上传失败，请重试。" />
      <NoticeBar tone="info" text="提示：有新版本可供安装。" />
      <NoticeBar tone="success" text="成功：更改已同步。" />
    </View>
  )
}
