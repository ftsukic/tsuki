/**
 * @title 边缘定位
 * @description 演示首选方向和对齐方式；空间不足时 Floating 会翻转方向或限制位置。
 */
import { Button, Popover } from '@ftsukic/tsuki'
import { View } from 'react-native'

const examples = [
  { label: '顶部', placement: 'top' },
  { label: '底部', placement: 'bottom' },
  { label: '左侧', placement: 'left' },
  { label: '右侧', placement: 'right' },
] as const

export default function PopoverPlacements() {
  return (
    <View style={{ alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 24 }}>
      {examples.map(({ label, placement }) => (
        <Popover asChild content={label + '定位'} key={placement} placement={placement}>
          <Button variant="outlined">{label}</Button>
        </Popover>
      ))}
    </View>
  )
}
