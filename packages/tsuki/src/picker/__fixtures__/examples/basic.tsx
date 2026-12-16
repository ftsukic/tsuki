/**
 * @title 基础滚轮选择
 * @description 从两个独立的滚轮列中选择值。
 */
import { useState } from 'react'
import { Picker, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

const sizes = [
  { label: '小号', value: 'small' },
  { label: '中号', value: 'medium' },
  { label: '大号', value: 'large' },
]

export default function Basic() {
  const [value, setValue] = useState<readonly (string | number)[]>(['medium', 2])
  return (
    <View style={{ gap: 8 }}>
      <Picker
        title="选择规格"
        columns={[sizes, [1, 2, 3, 4]]}
        classNames={{ root: 'overflow-hidden rounded-xl border border-tsuki-border' }}
        onChange={setValue}
        value={value}
      />
      <Text>
        当前选择：
        {value
          .map((item) =>
            item === 'small'
              ? '小号'
              : item === 'medium'
                ? '中号'
                : item === 'large'
                  ? '大号'
                  : item,
          )
          .join(' / ')}
      </Text>
    </View>
  )
}
