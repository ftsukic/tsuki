/**
 * @title 弹出选择器
 * @description 点击只读表单项，在底部弹窗中选择城市、日期或日期范围。
 */
import { useState } from 'react'
import { DatePicker, Field, Picker, PickerGroup, Popup, Surface, Text } from '@ftsukic/tsuki'
import type { PickerSelection } from '@ftsukic/tsuki'
import { View } from 'react-native'

type ActivePicker = 'city' | 'date' | 'range' | null

const cityOptions = ['上海', '北京', '深圳', '杭州', '成都']

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function formatDate(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function formatSelection(selection: PickerSelection | undefined) {
  const values = selection?.values ?? []
  if (values.length < 3) return ''
  return `${String(values[0]).padStart(4, '0')}-${pad(Number(values[1]))}-${pad(Number(values[2]))}`
}

export default function FieldPickerExample() {
  const [activePicker, setActivePicker] = useState<ActivePicker>(null)
  const [city, setCity] = useState('')
  const [pendingCity, setPendingCity] = useState(cityOptions[0])
  const [date, setDate] = useState(new Date(2026, 8, 15))
  const [dateLabel, setDateLabel] = useState('')
  const [rangeStart, setRangeStart] = useState(new Date(2026, 8, 10))
  const [rangeEnd, setRangeEnd] = useState(new Date(2026, 8, 20))
  const [rangeLabel, setRangeLabel] = useState('')

  const closePicker = () => setActivePicker(null)
  const openCityPicker = () => {
    setPendingCity(city || cityOptions[0])
    setActivePicker('city')
  }
  const handlePickerVisibleChange = (visible: boolean) => {
    if (!visible) closePicker()
  }

  return (
    <View style={{ gap: 8 }}>
      <Surface
        className="overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface"
        bordered={false}
        padding={0}
      >
        <Field
          testID="field-city"
          label="城市"
          placeholder="请选择城市"
          value={city}
          readOnly
          showArrow
          controlAlign="right"
          onPress={openCityPicker}
        />
        <Field
          testID="field-date"
          label="出发日期"
          placeholder="请选择日期"
          value={dateLabel}
          readOnly
          showArrow
          controlAlign="right"
          onPress={() => setActivePicker('date')}
        />
        <Field
          testID="field-range"
          label="行程区间"
          placeholder="请选择起止日期"
          value={rangeLabel}
          bordered={false}
          readOnly
          showArrow
          controlAlign="right"
          onPress={() => setActivePicker('range')}
        />
      </Surface>
      <Text className="text-tsuki-muted">
        点击选择行打开底部弹窗，确认后回填当前值；清空占位与右对齐箭头保持只读展示。
      </Text>

      <Popup
        testID="city-picker-popup"
        visible={activePicker === 'city'}
        onVisibleChange={handlePickerVisibleChange}
        position="bottom"
        round
        safeAreaInsetBottom
        styles={{ container: { padding: 0 } }}
      >
        <Picker
          className="w-full"
          testID="city-picker"
          title="选择城市"
          columns={[cityOptions]}
          value={[pendingCity]}
          onChange={(values) => setPendingCity(String(values[0] ?? cityOptions[0]))}
          onConfirm={(values) => {
            const nextCity = values[0]
            if (nextCity !== undefined) setCity(String(nextCity))
            closePicker()
          }}
          onCancel={closePicker}
        />
      </Popup>

      <Popup
        testID="date-picker-popup"
        visible={activePicker === 'date'}
        onVisibleChange={handlePickerVisibleChange}
        position="bottom"
        round
        safeAreaInsetBottom
        styles={{ container: { padding: 0 } }}
      >
        <DatePicker
          className="w-full"
          testID="departure-date-picker"
          title="选择出发日期"
          mode="date"
          value={date}
          onChange={setDate}
          onConfirm={(nextDate) => {
            setDate(nextDate)
            setDateLabel(formatDate(nextDate))
            closePicker()
          }}
          onCancel={closePicker}
        />
      </Popup>

      <Popup
        testID="range-picker-popup"
        visible={activePicker === 'range'}
        onVisibleChange={handlePickerVisibleChange}
        position="bottom"
        round
        safeAreaInsetBottom
        styles={{ container: { padding: 0 } }}
      >
        <PickerGroup
          className="w-full"
          testID="range-picker"
          title="选择行程区间"
          tabs={['开始日期', '结束日期']}
          nextStepText="下一步"
          onConfirm={(selections) => {
            const start = formatSelection(selections[0])
            const end = formatSelection(selections[1])
            if (start && end) setRangeLabel(`${start} ~ ${end}`)
            closePicker()
          }}
          onCancel={closePicker}
        >
          <DatePicker mode="date" value={rangeStart} onChange={setRangeStart} />
          <DatePicker mode="date" value={rangeEnd} onChange={setRangeEnd} />
        </PickerGroup>
      </Popup>
    </View>
  )
}
