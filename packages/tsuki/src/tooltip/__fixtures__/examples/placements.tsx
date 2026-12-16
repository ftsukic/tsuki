/**
 * @title 位置与富文本
 * @description 点击各个触发器，查看 Fixture 边缘附近的对齐方式和定位效果。
 */
import { Button, Tooltip } from '@ftsukic/tsuki'
import { View } from 'react-native'

const rows = [
  [
    { label: '左上', placement: 'top-start' },
    { label: '右上', placement: 'top-end' },
  ],
  [
    { label: '左下', placement: 'bottom-start' },
    { label: '右下', placement: 'bottom-end' },
  ],
] as const

export default function TooltipPlacements() {
  return (
    <View style={{ height: 300, justifyContent: 'space-between', padding: 8 }}>
      {rows.map((row) => (
        <View
          key={row[0].placement}
          style={{ flexDirection: 'row', justifyContent: 'space-between' }}
        >
          {row.map(({ label, placement }) => (
            <Tooltip
              content={`${label}：浮动气泡会翻转或移动，以保持在屏幕范围内。`}
              key={placement}
              placement={placement}
              asChild
              trigger="press"
            >
              <Button variant="outlined">{label}</Button>
            </Tooltip>
          ))}
        </View>
      ))}
    </View>
  )
}
