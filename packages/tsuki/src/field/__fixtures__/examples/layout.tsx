/**
 * @title 布局与对齐
 * @description 展示自适应宽度标签、前后缀控件和垂直多行表单项。
 */
import { Field, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Layout() {
  return (
    <View style={{ gap: 12 }}>
      <Surface
        className="overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface"
        bordered={false}
        padding={0}
      >
        <Field
          label="金额"
          labelWidth="auto"
          prefix="$"
          suffix="美元"
          controlAlign="right"
          placeholder="0.00"
        />
        <Field
          label="验证码"
          labelWidth="auto"
          placeholder="请输入验证码"
          extra={<Text className="text-tsuki-primary">发送</Text>}
          bordered={false}
        />
      </Surface>
      <Surface
        className="overflow-hidden rounded-xl border border-tsuki-border bg-tsuki-surface"
        bordered={false}
        padding={0}
      >
        <Field
          label="地址"
          layout="vertical"
          multiline
          maxLength={80}
          showCount
          placeholder="请输入街道、城市和邮政编码"
          help="最多输入 80 个字符。"
          bordered={false}
        />
      </Surface>
    </View>
  )
}
