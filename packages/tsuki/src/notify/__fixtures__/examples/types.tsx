/**
 * @title 语义类型
 * @description 比较主要、成功、警告和危险通知的颜色。
 */
import { useState } from 'react'
import { Button, Notify, Text } from '@ftsukic/tsuki'
import type { NotifyType } from '@ftsukic/tsuki'
import { View } from 'react-native'

const types: NotifyType[] = ['primary', 'success', 'warning', 'danger']
const typeLabels: Record<NotifyType, string> = {
  primary: '主要',
  success: '成功',
  warning: '警告',
  danger: '危险',
}

export default function Types() {
  const [visible, setVisible] = useState(false)
  const [type, setType] = useState<NotifyType>('primary')

  const show = (nextType: NotifyType) => {
    setType(nextType)
    setVisible(true)
  }

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {types.map((item) => (
          <Button
            key={item}
            size="small"
            variant={type === item ? 'solid' : 'secondary'}
            onPress={() => show(item)}
          >
            {typeLabels[item]}
          </Button>
        ))}
      </View>
      <Text className="text-tsuki-muted">
        每种类型都会映射到对应的语义颜色，并使用主要前景色文本。
      </Text>
      <Notify
        visible={visible}
        onVisibleChange={setVisible}
        type={type}
        message={`${typeLabels[type]}通知`}
      />
    </View>
  )
}
