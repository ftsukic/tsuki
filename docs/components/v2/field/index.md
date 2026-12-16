# Field 表单项

## 概述

`Field` 是 Tsuki v2 的表单行容器，统一处理标签、必填标记、控件区域、前缀/后缀/行尾扩展、错误与帮助反馈、水平/上下布局、底部发丝线边框以及禁用/只读状态。默认情况下会内置渲染 Tsuki v2 `Input`（复用单行原生适配与字体缩放）；传入 `children` 时则在 `control` 槽位安全渲染 Switch、RadioGroup、CheckboxGroup、Slider 或只读选择文本等自定义控件。

- [查看预览：基础输入、校验反馈、布局与自定义控件](../../../../packages/tsuki/src/field/__fixtures__/overview.tsx)

## 示例

```tsx
import { Field } from '@ftsukic/tsuki'

export function UsernameField() {
  return (
    <Field label="用户名" required clearable placeholder="请输入用户名" help="长度 4–20 个字符" />
  )
}
```

`Field` 默认内置 `Input` 不再绘制额外外框边框，以贴合表单行视觉；颜色与字体均来自当前 `TsukiProvider` / `ConfigProvider` 主题。

## 典型示例

- [基础用法：受控/非受控输入、必填星号与清除按钮](../../../../packages/tsuki/src/field/__fixtures__/examples/basic.tsx)
- [弹窗选择：结合 Picker、DatePicker 与 PickerGroup 的只读选择行](../../../../packages/tsuki/src/field/__fixtures__/examples/picker.tsx)
- [校验与反馈：错误提示的无障碍 alert、告警状态与帮助文案](../../../../packages/tsuki/src/field/__fixtures__/examples/validation.tsx)
- [布局：上下布局、标签对齐与宽度、prefix/suffix/extra 与无边框行](../../../../packages/tsuki/src/field/__fixtures__/examples/layout.tsx)
- [自定义控件与主题覆写：内嵌 Switch、可点击选择行与 Field Token](../../../../packages/tsuki/src/field/__fixtures__/examples/custom-control.tsx)

### 结合 Picker / DatePicker / PickerGroup 弹窗选择

移动端表单选择行推荐直接使用 `readOnly` + `onPress` + `showArrow` + `controlAlign="right"`，并保留 `value` 与 `placeholder` 交给内置只读 `Input` 展示当前值与占位文案。此时 `Field` 会给包裹内置 `Input` 的 `control` 容器以及 `Input` 本身设置 `pointerEvents="none"`，同时给内置 `Input` 设置 `accessible={false}`，避免 Android / iOS 真机上只读 `TextInput` 拦截文字区域的触摸或被读屏重复朗读；点击整行任意位置（含 placeholder / value 文字区域）都会稳定触发 `onPress`。传入 `children` 或未同时设置 `readOnly` 与 `onPress` 时保持原有交互行为。

通常搭配底部圆角 `Popup`（`position="bottom"`、`round`、`safeAreaInsetBottom`、`styles={{ container: { padding: 0 } }}`）承载 `Picker`、`DatePicker` 或 `PickerGroup`，并用单一互斥状态控制同一时刻只打开一个浮层：

```tsx
import { DatePicker, Field, Picker, Popup } from '@ftsukic/tsuki'
import { useState } from 'react'

export function CityField() {
  const [city, setCity] = useState('')
  const [pendingCity, setPendingCity] = useState('上海')
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Field
        label="城市"
        placeholder="请选择城市"
        value={city}
        readOnly
        showArrow
        controlAlign="right"
        onPress={() => {
          setPendingCity(city || '上海')
          setVisible(true)
        }}
      />
      <Popup
        visible={visible}
        onVisibleChange={setVisible}
        position="bottom"
        round
        safeAreaInsetBottom
        styles={{ container: { padding: 0 } }}
      >
        <Picker
          title="选择城市"
          columns={[['上海', '北京', '深圳', '杭州', '成都']]}
          value={[pendingCity]}
          onChange={(values) => setPendingCity(String(values[0]))}
          onConfirm={(values) => {
            setCity(String(values[0]))
            setVisible(false)
          }}
          onCancel={() => setVisible(false)}
        />
      </Popup>
    </>
  )
}
```

日期选择使用 `DatePicker`（`mode="date"`），确认后可将 `Date` 格式化为 `YYYY-MM-DD` 再回填 `value`；多步日期区间使用 `PickerGroup`（`tabs` + `nextStepText="下一步"`）内嵌多个 `DatePicker`，在 `onConfirm` 中接收各步骤的 `PickerSelection` 并拼接为 `YYYY-MM-DD ~ YYYY-MM-DD`。完整三场景示例见 [picker.tsx](../../../../packages/tsuki/src/field/__fixtures__/examples/picker.tsx)。

## API

### Field

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | 无 | 自定义表单控件，经 `renderTextContent` 安全渲染；省略时渲染内置 `Input`。 |
| `label` | `ReactNode` | 无 | 标签内容；纯文本会作为内置输入的默认 `accessibilityLabel`。 |
| `required` | `boolean` | `false` | 在标签后显示 `colorDanger` 星号 `*`。 |
| `labelWidth` | `number \| 'auto'` | Token `labelWidth`（`72`） | 水平布局下标签区域宽度。传 `'auto'` 时按标签内容实际宽度紧凑排版（不设固定宽度），并通过 `onLayout` 测量标签容器宽度使下方反馈文案继续与右侧控件列对齐；传非正数或 `NaN` 时回退到主题 `labelWidth`。 |
| `labelAlign` | `'left' \| 'center' \| 'right'` | `'left'` | 标签对齐方式。 |
| `layout` | `'horizontal' \| 'vertical'` | `'horizontal'` | 左右排列或上下排列；水平布局下多行输入时标签与行顶对齐。 |
| `controlAlign` | `'left' \| 'right'` | `'left'` | 控件对齐方式：自定义 `children` 为 `'right'` 时控件区尾部对齐且纯文本右对齐；内置 Input 透传 `textAlign` 默认 `'right'`（可由 `inputProps.textAlign` 覆盖）。 |
| `status` | `'default' \| 'error' \| 'warning'` | `'default'` | 校验状态；传入非空 `error` 时自动按 `'error'` 处理。 |
| `error` | `ReactNode` | 无 | 错误反馈，使用 `colorDanger`，容器带 `accessibilityRole="alert"` 与 `accessibilityLiveRegion="polite"`。 |
| `help` | `ReactNode` | 无 | 帮助反馈；默认为 `colorMuted`，`warning` 状态为 `colorWarning`，`error` 状态为 `colorDanger`。水平布局有标签时反馈与右侧输入列起点对齐。 |
| `prefix` / `suffix` | `ReactNode` | 无 | 控件前后内容槽位，容器垂直居中且不收缩。 |
| `extra` | `ReactNode` | 无 | 行尾扩展区，如验证码按钮或文字操作，容器垂直居中且不收缩。 |
| `showArrow` | `boolean` | `false` | 在 `extra` 之后渲染与 `Cell` 一致的标准右箭头（`RightOutlined`，`Cell.iconSize` 16px，`colorMuted`），包裹在 `arrow` 槽位中。 |
| `bordered` | `boolean` | `true` | 是否显示底部内缩发丝分割线（`divider` 槽位，左右缩进等于 `paddingHorizontal`）。 |
| `disabled` | `boolean` | `false` | 降低根节点透明度（`0.4`）并同步禁用内置 `Input` / 点击行。 |
| `readOnly` | `boolean` | `false` | 只读状态，透传给内置 `Input`；未传 `children` 且同时传入 `onPress` 时，`control` 容器与内置 `Input` 设置 `pointerEvents="none"`，内置 `Input` 同时设置 `accessible={false}`，避免拦截整行点击。 |
| `onPress` | `() => void` | 无 | 使整行成为 `Pressable`，默认 `accessibilityRole="button"`，适用于唤起 Picker/DatePicker 的选择型表单项；配合 `readOnly` 且未传 `children` 时点击 placeholder / value 区域也能触发。 |
| `value` / `defaultValue` | `string` | 无 | 内置 Input 的受控/非受控值。 |
| `onChangeText` | `(text: string) => void` | 无 | 内置 Input 文本变化回调。 |
| `placeholder` | `string` | 无 | 内置 Input 占位文本。 |
| `clearable` | `boolean` | 单行 `true` / 多行 `false` | 映射为内置 Input 的 `allowClear`；单行默认开启、多行默认关闭，可显式传 `true`/`false` 覆盖（未传 `clearable` 时也可通过 `inputProps.allowClear` 控制）。 |
| `secureTextEntry` / `multiline` / `maxLength` / `showCount` / `keyboardType` / `returnKeyType` | 对应 `InputProps` | 无 | 直接透传给内置 Input 的常用属性。 |
| `inputProps` | `Omit<InputProps, 'disabled' \| 'readOnly'>` | 无 | 追加透传给内置 Input 的属性；顶层字段属性优先于 `inputProps`，内置输入始终使用无外框模式。 |
| `className` / `classNames` | `string` / `FieldClassNames` | 无 | 根节点与语义槽位 `root`、`row`、`label`、`labelContainer`、`control`、`prefix`、`suffix`、`extra`、`arrow`、`feedback`、`error`、`help`、`divider` 的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `FieldStyles` | 无 | 样式覆盖；`style` 指向根节点，`styles` 分别覆盖各语义槽位，优先级为默认 < `classNames` < `styles` < `style`。 |
| 其他属性 | React Native `ViewProps` | 无 | 透传到根节点（如 `testID`、`accessibilityLabel`）。 |

### 行容器与视觉规范

- 根节点默认使用 `semantic.colorSurface` 背景、`theme.components.Cell.minHeight`（44px）最小行高并垂直居中，与 `Cell` 表单行保持统一的移动端分组视觉。
- 分组示例建议使用圆角卡片容器包裹多个 `Field`，卡片内各行紧贴排列，最后一行设置 `bordered={false}`。
- 默认 `labelWidth` 为 `72`（可容纳常见 4 个汉字与必填星号），显著减少短标签后的空白；需要根据标签内容紧凑排版时设置 `labelWidth="auto"`，标签容器不再设置固定宽度，仅保留右侧 12px 间距。
- 标签外层容器可通过 `classNames.labelContainer` / `styles.labelContainer` 定制；垂直布局同样支持该槽位。水平布局下 `help` / `error` 的左缩进在数字宽度时等于 `labelWidth + 12`，在 `'auto'` 模式下等于实测标签宽度 `+ 12`。

### 无障碍说明

- 内置输入自动继承 `label` 的纯文本作为 `accessibilityLabel`；也可通过 `inputProps.accessibilityLabel` 显式覆盖。
- `error` 反馈使用 `alert` 角色与 `polite` 实时区域，便于读屏及时播报。
- 提供 `onPress` 时整行以按钮语义暴露（可通过 `accessibilityRole` 覆盖），`disabled` 时同步禁用并阻止点击。
- `readOnly` + `onPress` 且未传 `children` 时，内置 `Input` 设置 `accessible={false}` 并从触摸命中中移除，避免屏幕阅读器重复朗读或子输入框拦截整行按钮点击。

## 主题 Token

`FieldThemeTokens` 通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.Field` 覆盖。Light / Dark 默认值相同，字号与行高 Token 自动随 `typography.fontScale` 缩放。

| Token                | 默认值 | 说明                                     |
| -------------------- | ------ | ---------------------------------------- |
| `labelWidth`         | `72`   | 水平布局标签默认宽度                     |
| `paddingHorizontal`  | `16`   | 根节点水平内边距                         |
| `paddingVertical`    | `12`   | 根节点垂直内边距                         |
| `labelFontSize`      | `15`   | 标签字号（随 `fontScale` 缩放）          |
| `labelLineHeight`    | `22`   | 标签行高（随 `fontScale` 缩放）          |
| `feedbackFontSize`   | `12`   | 错误/帮助反馈字号（随 `fontScale` 缩放） |
| `feedbackLineHeight` | `16`   | 错误/帮助反馈行高（随 `fontScale` 缩放） |

```tsx
import { ConfigProvider, Field } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      Field: {
        labelWidth: 104,
        paddingHorizontal: 12,
        labelFontSize: 14,
        labelLineHeight: 20,
      },
    },
  }}
>
  <Field label="用户名" required placeholder="请输入用户名" />
</ConfigProvider>
```
