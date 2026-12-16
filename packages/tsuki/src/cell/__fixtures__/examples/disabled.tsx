/**
 * @title 禁用状态
 * @description 切换禁用状态，并确认禁用期间按压次数不会增加。
 */
import { useState } from 'react'
import { Button, Cell, CellGroup, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Disabled() {
  const [disabled, setDisabled] = useState(true)
  const [pressCount, setPressCount] = useState(0)

  return (
    <View style={{ gap: 12 }}>
      <Button variant="outlined" size="small" onPress={() => setDisabled((value) => !value)}>
        {disabled ? '启用单元格' : '禁用单元格'}
      </Button>
      <CellGroup inset title="交互状态">
        <Cell
          title="点击此行"
          value={disabled ? '已禁用' : '已启用'}
          showArrow
          disabled={disabled}
          onPress={() => setPressCount((count) => count + 1)}
        />
      </CellGroup>
      <Text>成功按压次数：{pressCount}</Text>
    </View>
  )
}
