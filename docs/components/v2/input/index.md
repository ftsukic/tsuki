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
| `prefix` | `ReactNode` | — | TextInput 前方的内容节点。 |
| `suffix` | `ReactNode` | — | TextInput 后方的内容节点。 |
| `allowClear` | `boolean \| { clearIcon?: ReactNode }` | `false` | 可编辑且有内容时显示清空按钮；默认使用 `CloseCircleFilled`，对象可自定义清空图标。 |
| `onClear` | `() => void` | — | 清空后调用；按钮同时触发 `onChangeText('')`。 |
| `visibilityToggle` | `boolean \| { visible?: boolean; onVisibleChange?: (visible: boolean) => void; iconRender?: (visible: boolean) => ReactNode }` | `false` | 显示密码显隐按钮。启用后默认密文；可用 `visible` 和 `onVisibleChange` 受控，也可由组件维护状态。 |
| `multiline` | `TextInputProps['multiline']` | `false` | 继承的多行模式。启用后有边框容器使用 `min-h-tsuki-input py-2`，不再强制固定高度，输入文字顶部对齐需设置 `textAlignVertical="top"`。 |
| `showCount` | `boolean \| ((info: { count: number; maxLength?: number }) => ReactNode)` | `false` | 在输入框下方右侧显示当前 UTF-16 字符数；存在 `maxLength` 时默认格式为 `count/maxLength`，函数可自定义内容。 |
| `placeholder` | `string` | — | 继承的占位文字。 |
| `className` | `string` | — | 根容器的 NativeWind 类名。 |
| `classNames` | `InputClassNames` | — | `root`、`input`、`prefix`、`clear`、`visibilityToggle`、`suffix` 和 `count` 插槽类名。 |
| `style` | `StyleProp<ViewStyle>` | — | 根容器原生样式。 |
| `styles` | `InputStyles` | — | 根容器、TextInput、前缀/后缀、清空按钮、密码切换按钮和字数 Text 的原生插槽样式。 |

`Input` 的 ref 转发给内部 React Native TextInput。其受控与非受控行为遵循原生 TextInput 的 `value`/`defaultValue` 约定；`showCount` 在受控更新和非受控输入后同步当前长度。多行字数区域位于 TextInput 之外，不会遮挡编辑内容；多行模式默认将文字顶端对齐。

`allowClear` 按钮位于 TextInput 后、密码显隐按钮前；密码按钮之后才渲染 `suffix`。清空按钮使用 `accessibilityRole="button"` 和 `accessibilityLabel="清除输入"`。密码按钮的无障碍名称随状态显示为“显示密码”或“隐藏密码”。禁用、只读或 `editable={false}` 时密码按钮仍显示为禁用状态。若设置 TextInput 的 `testID`，清空和显隐按钮分别使用 `${testID}-clear` 与 `${testID}-visibility-toggle`。

## 主题定制

通过 `TsukiProvider` 或嵌套 `ConfigProvider` 覆盖 `theme.components.Input`。`InputThemeTokens` 包括以下值：

| Token             | 默认值 | 说明                                                   |
| ----------------- | ------ | ------------------------------------------------------ |
| `borderRadius`    | `8`    | `--tsuki-input-border-radius`，输入框圆角。            |
| `height`          | `44`   | `--tsuki-input-height`，单行输入框高度。               |
| `disabledOpacity` | `0.4`  | `--tsuki-input-disabled-opacity`，禁用状态的不透明度。 |

背景、边框和文字颜色使用 `semantic.colorSurface`、`semantic.colorBorder`、`semantic.colorForeground` 与 `semantic.colorMuted`。多行模式仍使用 `height` token 作为最小高度类的基础值。

## 无障碍

Input 将 TextInput 的无障碍属性传递到底层控件。请为没有可见标签的输入框提供 `accessibilityLabel`。错误信息会合并到已有的 `accessibilityHint` 之后；禁用状态会更新 `accessibilityState.disabled`。

## 边界与未支持 API

根 `style` 作用于容器，`styles.input` 才作用于原生 TextInput 的文字和布局样式；其他具名插槽样式分别作用于对应容器。`classNames.visibilityToggle` / `styles.visibilityToggle` 仅作用于密码显隐按钮；`style` 与各 `styles` 插槽在同槽 NativeWind 类名之后应用。

v2 Input 不实现 v1 的 `clearable`、`showWordLimit`、`formatter` 或 `autoSize`。`showCount` 只负责展示长度，不会自动截断；需要限制输入长度时请同时传入原生 `maxLength`。
