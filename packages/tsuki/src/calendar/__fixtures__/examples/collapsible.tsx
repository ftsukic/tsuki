/**
 * @title 月视图与周视图切换
 * @description 点击或上下拖动手柄，在月视图和周视图之间切换。
 */
import { useState } from 'react'
import { Calendar, Text } from '@ftsukic/tsuki'
import type { CalendarMode } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Collapsible() {
  const [mode, setMode] = useState<CalendarMode>('month')
  return (
    <View style={{ gap: 8 }}>
      <Text className="text-tsuki-muted">
        当前视图：{mode === 'month' ? '月' : '周'}。点击手柄或上下拖动即可收起或展开。
      </Text>
      <Calendar
        collapsible
        mode={mode}
        onModeChange={setMode}
        defaultCurrentDate={new Date(2026, 5, 17)}
        defaultValue={new Date(2026, 5, 17)}
      />
    </View>
  )
}
