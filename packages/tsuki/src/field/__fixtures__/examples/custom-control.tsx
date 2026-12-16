/**
 * @title 自定义控件与主题
 * @description 嵌入 Switch、自带箭头的右对齐选择行，并统一覆盖分组主题。
 */
import { useState } from 'react'
import { ConfigProvider, Field, Surface, Switch, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function CustomControl() {
  const [notifications, setNotifications] = useState(true)
  const [city, setCity] = useState('Shanghai')
  return (
    <ConfigProvider
      theme={{
        components: {
          Field: {
            labelWidth: 112,
            paddingVertical: 10,
            labelFontSize: 14,
            labelLineHeight: 20,
          },
        },
      }}
    >
      <View style={{ gap: 8 }}>
        <Surface
          className="overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface"
          bordered={false}
          padding={0}
        >
          <Field label="通知" controlAlign="right">
            <Switch value={notifications} onChange={setNotifications} />
          </Field>
          <Field
            label="城市"
            readOnly
            controlAlign="right"
            showArrow
            onPress={() => setCity((current) => (current === 'Shanghai' ? 'Beijing' : 'Shanghai'))}
          >
            {city === 'Shanghai' ? '上海' : '北京'}
          </Field>
          <Field
            label="自定义备注"
            layout="vertical"
            help="自定义控件会安全地显示在控件插槽中。"
            bordered={false}
          >
            <Text className="text-tsuki-foreground">自定义文本控件</Text>
          </Field>
        </Surface>
      </View>
    </ConfigProvider>
  )
}
