/**
 * @title 基础用法
 * @description 选择一个字符串选项，并显示当前选项。
 */
import { useState } from 'react'
import { Segmented, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Basic() {
  const [value, setValue] = useState<string | number>('list')

  return (
    <View style={{ gap: 8 }}>
      <Segmented
        options={[
          { label: '列表', value: 'list' },
          { label: '网格', value: 'grid' },
        ]}
        value={value}
        onChange={setValue}
        styles={{
          indicator: { backgroundColor: '#055ffd' },
          label: { color: '#8c8c8c' },
          selectedLabel: { color: '#ffffff', fontWeight: '600' },
        }}
      />
      <Text>视图：{value === 'list' ? '列表' : '网格'}</Text>
    </View>
  )
}
