/**
 * @title Multi-line input
 * @description Enter multiple lines and watch the character count update.
 */
import { Input } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Multiline() {
  return (
    <View style={{ width: 288 }}>
      <Input
        accessibilityLabel="多行备注"
        className="h-[120px] bg-tsuki-fill"
        defaultValue="第一行内容"
        maxLength={60}
        multiline
        numberOfLines={4}
        placeholder="请输入备注"
        showCount
        textAlignVertical="top"
      />
    </View>
  )
}
