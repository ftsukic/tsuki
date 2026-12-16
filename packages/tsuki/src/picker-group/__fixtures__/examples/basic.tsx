/**
 * @title 基础日期范围分组
 * @description 在两步 PickerGroup 中组合起止日期选择器，并共用一个工具栏。
 */
import { useState } from 'react'
import { DatePicker, PickerGroup, Text } from '@ftsukic/tsuki'
import type { PickerSelection } from '@ftsukic/tsuki'
import { View } from 'react-native'

function formatDate(selection: PickerSelection | undefined) {
  const values = selection?.values ?? []
  if (values.length < 3) return '--'
  return `${values[0]}-${String(values[1]).padStart(2, '0')}-${String(values[2]).padStart(2, '0')}`
}

export default function Basic() {
  const [summary, setSummary] = useState('请选择开始和结束日期。')
  return (
    <View style={{ gap: 12 }}>
      <Text className="text-tsuki-foreground">{summary}</Text>
      <PickerGroup
        title="选择日期范围"
        tabs={['开始日期', '结束日期']}
        classNames={{ root: 'overflow-hidden rounded-xl border border-tsuki-border' }}
        onConfirm={(selections) => {
          setSummary(`已选择：${formatDate(selections[0])} 至 ${formatDate(selections[1])}`)
        }}
      >
        <DatePicker mode="date" defaultValue={new Date(2026, 8, 10)} />
        <DatePicker mode="date" defaultValue={new Date(2026, 8, 20)} />
      </PickerGroup>
    </View>
  )
}
