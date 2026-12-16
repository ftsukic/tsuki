/**
 * @title 逐步选择日期
 * @description 通过 nextStepText 从开始日期进入结束日期，再确认汇总结果。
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

export default function NextStep() {
  const [summary, setSummary] = useState('点击“下一步”选择结束日期，然后确认。')
  return (
    <View style={{ gap: 12 }}>
      <Text className="text-tsuki-muted">{summary}</Text>
      <PickerGroup
        title="选择日期范围"
        tabs={['开始日期', '结束日期']}
        nextStepText="下一步"
        classNames={{ root: 'overflow-hidden rounded-xl border border-tsuki-border' }}
        onConfirm={(selections) => {
          setSummary(`已确认：${formatDate(selections[0])} 至 ${formatDate(selections[1])}`)
        }}
      >
        <DatePicker mode="date" defaultValue={new Date(2026, 8, 10)} />
        <DatePicker mode="date" defaultValue={new Date(2026, 8, 20)} />
      </PickerGroup>
    </View>
  )
}
