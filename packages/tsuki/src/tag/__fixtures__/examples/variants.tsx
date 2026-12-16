/**
 * @title 样式与语义色
 * @description 对比实心、柔和与描边样式在不同语义色下的效果。
 */
import { Tag } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Variants() {
  return (
    <View style={{ gap: 8 }}>
      {(['solid', 'soft', 'outline'] as const).map((variant) => (
        <View key={variant} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(['primary', 'success', 'warning', 'danger', 'neutral'] as const).map((tone) => (
            <Tag key={tone} variant={variant} tone={tone}>
              {
                {
                  primary: '主要',
                  success: '成功',
                  warning: '警告',
                  danger: '危险',
                  neutral: '中性',
                }[tone]
              }
            </Tag>
          ))}
        </View>
      ))}
    </View>
  )
}
