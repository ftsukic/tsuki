/**
 * @title 多行输入
 * @description 滚动较长的多行内容，观察固定在右下角的计数器和紧凑内边距。
 */
import { Input, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const longNote = [
  '1. 确认本周版本的发布范围与验收标准。',
  '2. 汇总 MuMu 模拟器上的多行输入复测结果。',
  '3. 检查超长内容在固定高度容器内可上下滚动。',
  '4. 验证计数器固定在右下角且不会被长文本覆盖。',
  '5. 确认多行输入默认不显示清空按钮。',
  '6. 继续输入更多内容以观察滚动与计数更新。',
].join('\n')

export default function Multiline() {
  return (
    <View style={{ gap: 12 }}>
      <Input
        accessibilityLabel="固定高度多行备注"
        className="h-[120px] bg-tsuki-fill"
        defaultValue={longNote}
        maxLength={200}
        multiline
        placeholder="请输入备注"
        showCount
        textAlignVertical="top"
      />
      <Input
        accessibilityLabel="自适应高度多行备注"
        className="min-h-[88px] bg-tsuki-fill"
        defaultValue="较短的多行内容，计数器紧贴内容下方右侧。"
        maxLength={200}
        multiline
        placeholder="请输入补充说明"
        showCount
        textAlignVertical="top"
      />
      <Text className="text-tsuki-muted">
        固定高度示例默认关闭清空按钮；内容超出高度后可在输入框内上下滚动，计数始终固定在右下角。
      </Text>
    </View>
  )
}
