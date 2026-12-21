/**
 * @title Message 类型
 * @description 展示 info、success、warning、error 和 loading 顶部消息。
 */
import { Button, Message } from '@ftsukic/tsuki'
import type { MessageType } from '@ftsukic/tsuki'
import { useState } from 'react'
import { View } from 'react-native'

const types: MessageType[] = ['info', 'success', 'warning', 'error', 'loading']

export default function Basic() {
  const [visible, setVisible] = useState(false)
  const [type, setType] = useState<MessageType>('info')

  return (
    <View style={{ gap: 8, flexDirection: 'row', flexWrap: 'wrap' }}>
      {types.map((nextType) => (
        <Button
          key={nextType}
          size="small"
          variant="outlined"
          onPress={() => {
            setType(nextType)
            setVisible(true)
          }}
        >
          {nextType}
        </Button>
      ))}
      <Message
        visible={visible}
        type={type}
        message={`${type} message`}
        duration={type === 'loading' ? 0 : 2000}
        onVisibleChange={setVisible}
      />
    </View>
  )
}
