/**
 * @title Loading and disabled
 * @description Toggle loading and disabled states, then verify blocked presses and recovery.
 */
import { useState } from 'react'
import { Button, Icon, Text, useTsukiTheme } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function States() {
  const [loading, setLoading] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [pressCount, setPressCount] = useState(0)
  const { semantic } = useTsukiTheme()

  return (
    <View style={{ gap: 12 }}>
      <Button
        loading={loading}
        disabled={disabled}
        icon={<Icon name="CheckOutlined" size={16} color={semantic.colorPrimaryForeground} />}
        onPress={() => setPressCount((count) => count + 1)}
      >
        保存更改
      </Button>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button variant="outlined" size="small" onPress={() => setLoading((value) => !value)}>
          {loading ? '结束加载' : '开始加载'}
        </Button>
        <Button variant="ghost" size="small" onPress={() => setDisabled((value) => !value)}>
          {disabled ? '启用操作' : '禁用操作'}
        </Button>
      </View>
      <Text>成功按压次数：{pressCount}</Text>
    </View>
  )
}
