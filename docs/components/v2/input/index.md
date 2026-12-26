# Input 输入框

Input 在主题容器中渲染 React Native TextInput。原生值、键盘、焦点、提交和无障碍行为由 TextInput 提供；组件增加前后缀、禁用状态、错误提示、可选清空按钮和密码显隐切换。

## 引入

从 `@ftsukic/tsuki` 导入 `Input`。同时导出 `InputProps`、`InputClassNames`、`InputStyles` 和 `InputVisibilityToggleOptions` 类型。

```tsx
import { Input } from '@ftsukic/tsuki'
import { useState } from 'react'

export function EmailField() {
  const [email, setEmail] = useState('')
  return (
    <Input
      accessibilityLabel="邮箱地址"
      keyboardType="email-address"
      value={email}
      onChangeText={setEmail}
      placeholder="name@example.com"
    />
  )
}
```

## 代码演示

- [全部示例](../../../../packages/tsuki/src/input/__fixtures__/overview.tsx)
- [原生输入行为](../../../../packages/tsuki/src/input/__fixtures__/examples/basic.tsx)
- [前后缀与校验](../../../../packages/tsuki/src/input/__fixtures__/examples/accessories.tsx)
- [语义样式槽](../../../../packages/tsuki/src/input/__fixtures__/examples/semantic-classes.tsx)
- [禁用状态](../../../../packages/tsuki/src/input/__fixtures__/examples/disabled.tsx)
- [密码显隐](../../../../packages/tsuki/src/input/__fixtures__/examples/password.tsx)
- [多行输入](../../../../packages/tsuki/src/input/__fixtures__/examples/multiline.tsx)
- [主题覆盖](../../../../packages/tsuki/src/input/__fixtures__/examples/theme.tsx)

## API

`InputProps` 继承 React Native `TextInputProps`，但由组件重新定义根容器的 `style` 和 `className`。其余 TextInput 属性（例如 `value`、`defaultValue`、`onChangeText`、键盘选项、焦点回调、`numberOfLines` 和无障碍属性）会传递给原生 TextInput。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | — | 当前输入值；设置后为受控模式。 |
| `defaultValue` | `string` | — | 非受控模式的初始输入值。 |
| `onChangeText` | `(value: string) => void` | — | 文本变化回调。 |
| `editable` | `boolean` | `true` | 继承的编辑开关；`disabled` 启用时强制为 `false`。 |
| `disabled` | `boolean` | `false` | 设置 `editable={false}`，并合并无障碍 disabled 状态；优先于显式 `editable`。 |
| `bordered` | `boolean` | `true` | 显示带边框、圆角、表面背景和内边距的输入容器；设为 `false` 时使用透明内联容器。 |
| `error` | `string` | — | 非空时（`bordered` 开启时）使用语义危险色边框，并将错误文字追加到 `accessibilityHint`。 |
| `prefix` | `ReactNode` | — | TextInput 前方的内容节点，包裹在 `flex-row items-center justify-center shrink-0` 容器中并经 `renderTextContent` 安全渲染。 |
| `suffix` | `ReactNode` | — | TextInput 后方的内容节点（位于清空与显隐按钮之后），容器同样居中且不收缩，可放置图标或可点击按钮。 |
| `allowClear` | `boolean \| { clearIcon?: ReactNode }` | 单行 `true` / 多行 `false` | 可编辑且有内容时显示清空按钮；默认使用 `CloseCircleFilled`，对象可自定义清空图标。单行默认开启、多行默认关闭，传 `false` 关闭或传 `true`/对象显式开启；`disabled`、`readOnly` 或 `editable={false}` 时不显示。 |
| `onClear` | `() => void` | — | 清空后调用；按钮同时触发 `onChangeText('')`。 |
| `visibilityToggle` | `boolean \| { visible?: boolean; onVisibleChange?: (visible: boolean) => void; iconRender?: (visible: boolean) => ReactNode }` | `false` | 显示密码显隐按钮。启用后默认密文；可用 `visible` 和 `onVisibleChange` 受控，也可由组件维护状态。 |
| `multiline` | `TextInputProps['multiline']` | `false` | 继承的多行模式。启用后有边框容器使用 `min-h-tsuki-input py-2`，不再强制固定高度；多行 TextInput 默认 `scrollEnabled`（Android 同时默认 `nestedScrollEnabled`）、去掉原生上下内边距并顶部对齐，超长内容可在输入框内滚动。 |
| `showCount` | `boolean \| ((info: { count: number; maxLength?: number }) => ReactNode)` | `false` | 在输入框下方右侧显示当前 UTF-16 字符数；存在 `maxLength` 时默认格式为 `count/maxLength`，函数可自定义内容。 |
| `placeholder` | `string` | — | 继承的占位文字；占位色默认使用 `semantic.colorMuted`，可通过继承的 `placeholderTextColor` 覆盖。 |
| `className` | `string` | — | 根容器的 NativeWind 类名。 |
| `classNames` | `InputClassNames` | — | `root`、`input`、`prefix`、`clear`、`visibilityToggle`、`suffix` 和 `count` 插槽类名。 |
| `style` | `StyleProp<ViewStyle>` | — | 根容器原生样式。 |
| `styles` | `InputStyles` | — | 根容器、TextInput、前缀/后缀、清空按钮、密码切换按钮和字数 Text 的原生插槽样式。 |

`Input` 的 ref 转发给内部 React Native TextInput。其受控与非受控行为遵循原生 TextInput 的 `value`/`defaultValue` 约定；`showCount` 在受控更新和非受控输入后同步当前长度。多行字数区域位于 TextInput 之外，不会遮挡编辑内容；多行模式默认将文字顶端对齐。

无边框单行模式（`bordered={false}` 且非多行）会使用 `max(24, ceil(Input.fontSize * 1.5))` 作为根容器与 TextInput 的稳定 `minHeight`，避免清空按钮显隐或中英文切换造成行高跳动，同时保持 TextInput `height` 为 `undefined` 并随 `fontScale` 缩放。清空与密码显隐按钮使用 24×24 布局尺寸配合 `hitSlop={6}`（36×36 触控热区）。多行且未开启 `showCount` 时根容器使用 `items-start`，让右侧操作图标停在右上角。

多行且开启 `showCount` 时，根容器使用 `flex-col items-stretch overflow-hidden`，输入区以 `flexGrow: 1, flexShrink: 1, minHeight: 0` 占据计数器上方空间（固定高度时自动钳制并允许内部滚动，无固定高度时保持自然高度），计数区使用 `shrink-0` 固定在右下角，永不被长文本覆盖或挤压。多行 `TextInput` 默认 `scrollEnabled`（外部可显式传 `false`），Android 默认 `nestedScrollEnabled`，样式上移除原生 `paddingTop` / `paddingBottom` 并设置 `alignSelf: stretch`，且不设置固定 `height`。

`allowClear` 按钮位于 TextInput 后、密码显隐按钮前；密码按钮之后才渲染 `suffix`。清空按钮使用 `accessibilityRole="button"` 和 `accessibilityLabel="清除输入"`。密码按钮的无障碍名称随状态显示为“显示密码”或“隐藏密码”。禁用、只读或 `editable={false}` 时密码按钮仍显示为禁用状态。若设置 TextInput 的 `testID`，清空和显隐按钮分别使用 `${testID}-clear` 与 `${testID}-visibility-toggle`。

## 主题定制

通过 `TsukiProvider` 或嵌套 `ConfigProvider` 覆盖 `theme.components.Input`。`InputThemeTokens` 包括以下值：

| Token             | 默认值 | 说明                                                     |
| ----------------- | ------ | -------------------------------------------------------- |
| `borderRadius`    | `8`    | `--tsuki-input-border-radius`，输入框圆角。              |
| `height`          | `44`   | `--tsuki-input-height`，单行输入框高度。                 |
| `disabledOpacity` | `0.4`  | `--tsuki-input-disabled-opacity`，禁用状态的不透明度。   |
| `fontSize`        | `16`   | 单行输入的字号，并用于 iOS 与 HarmonyOS 的垂直布局计算。 |
| `countFontSize`   | `12`   | 字数计数器字号。                                         |

背景、边框和文字颜色使用 `semantic.colorSurface`、`semantic.colorBorder`、`semantic.colorForeground` 与 `semantic.colorMuted`。多行模式仍使用 `height` token 作为最小高度类的基础值。

单行 iOS 输入会根据字号与设计高度移除上下内边距并设置标准 RN `lineHeight`；HarmonyOS 单行输入会设置明确高度、行高与相等的上下内边距，使文本行框位于输入区域中间，不依赖 RNOH 未支持的 `textAlignVertical` / `includeFontPadding`；Android 继续使用 `textAlignVertical="center"` 和 `includeFontPadding={false}`。可通过 `TsukiProvider` 或 `ConfigProvider` 的 `theme.singleLineTextInput` 注入自定义输入组件：

```tsx
<ConfigProvider
  theme={{
    singleLineTextInput: {
      Component: NativeSingleLineTextInput,
      mode: 'native-single-line',
    },
  }}
>
  <Input placeholder="使用宿主原生单行输入框" />
</ConfigProvider>
```

`native-single-line` 模式不会叠加 RN iOS 字号补偿，并接收内联字体、字号、颜色、高度、占位符颜色与布局样式。默认的 `rn-text-input` 模式使用标准 RN 单行路径。多行 `Input` 始终使用 RN TextInput，不受该适配器影响。

## 无障碍

Input 将 TextInput 的无障碍属性传递到底层控件。请为没有可见标签的输入框提供 `accessibilityLabel`。错误信息会合并到已有的 `accessibilityHint` 之后；禁用状态会更新 `accessibilityState.disabled`。

## 边界与未支持 API

根 `style` 作用于容器，`styles.input` 才作用于原生 TextInput 的文字和布局样式；其他具名插槽样式分别作用于对应容器。`classNames.visibilityToggle` / `styles.visibilityToggle` 仅作用于密码显隐按钮；`style` 与各 `styles` 插槽在同槽 NativeWind 类名之后应用。

v2 Input 不实现 v1 的 `clearable`、`showWordLimit`、`formatter` 或 `autoSize`。`showCount` 只负责展示长度，不会自动截断；需要限制输入长度时请同时传入原生 `maxLength`。
