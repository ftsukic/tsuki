/**
 * @title Interactive
 * @description Compares an enabled counter icon with a disabled icon controlled by a toggle.
 */
import { Button, Icon, Text } from '@ftsukic/tsuki'
import { useState } from 'react'
import { View } from 'react-native'

export default function Interactive() {
  const [count, setCount] = useState(0)
  const [disabled, setDisabled] = useState(true)
  return (
    <View style={{ gap: 12, alignItems: 'flex-start' }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 12,
        }}
      >
        <Icon
          name="PlusOutlined"
          accessibilityLabel="增加计数"
          size={20}
          touchableSize={44}
          onPress={() => setCount((value) => value + 1)}
        />
        <Text>启用图标，计数：{count}</Text>
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 12,
        }}
      >
        <Icon
          name="PlusOutlined"
          accessibilityLabel="禁用的增加图标"
          size={20}
          disabled={disabled}
          style={{ opacity: disabled ? 0.4 : 1 }}
          onPress={() => setCount((value) => value + 1)}
        />
        <Button variant="outlined" size="small" onPress={() => setDisabled((value) => !value)}>
          {disabled ? '启用图标' : '禁用图标'}
        </Button>
      </View>
    </View>
  )
}
