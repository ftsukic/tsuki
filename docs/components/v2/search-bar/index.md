# SearchBar 搜索栏

## 概述

`SearchBar` 是基于原生输入框的搜索控件，支持搜索图标、自定义清除图标、取消操作、只读入口模式、平方/圆角外形以及语义样式插槽。

- [查看预览：基础、受控、只读入口、外形与插槽示例](../../../../packages/tsuki/src/search-bar/__fixtures__/overview.tsx)

## 示例

```tsx
import { SearchBar } from '@ftsukic/tsuki'

export function SearchField() {
  return <SearchBar placeholder="Search" />
}
```

## 典型示例

- [基础搜索：默认搜索图标、清除按钮与取消操作](../../../../packages/tsuki/src/search-bar/__fixtures__/examples/basic.tsx)
- [受控搜索：由应用维护输入值与提交回调](../../../../packages/tsuki/src/search-bar/__fixtures__/examples/controlled.tsx)
- [只读搜索入口：禁用键盘输入并响应点击，包含居中搜索入口胶囊](../../../../packages/tsuki/src/search-bar/__fixtures__/examples/read-only.tsx)
- [外形与自定义插槽：square/round 外形与自定义前后缀、清除图标](../../../../packages/tsuki/src/search-bar/__fixtures__/examples/shape-and-slots.tsx)

## API

### SearchBar

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | 无 | 受控搜索文本；变化后由调用方通过 `onChange` 回写。 |
| `defaultValue` | `string` | `''` | 非受控初始文本。 |
| `onChange` | `(value: string) => void` | 无 | 文本或清除变化时触发。 |
| `placeholder` | `string` | 无 | 占位文本；只读模式在无当前值时展示该文本，并可通过继承的 `placeholderTextColor` 覆盖默认语义弱化色。 |
| `shape` | `'square' \| 'round'` | `'square'` | `square` 使用 Input 主题圆角，`round` 使用输入高度一半的胶囊圆角。 |
| `align` | `'left' \| 'center'` | `'left'` | 控制文本对齐；只读模式渲染单行文本并按此属性对齐，可编辑居中模式透传 `textAlign="center"`（可由 `textAlign` 覆盖）。 |
| `clearable` | `boolean` | `true` | 有值时显示清除按钮；清除会依次触发 `onChange('')`、`onChangeText('')` 与 `onClear`。`readOnly` 时清除按钮禁用并阻断点击，居中只读胶囊不显示清除按钮。 |
| `clearIcon` | `ReactNode` | 内置关闭图标 | 清除按钮图标；优先于 `SearchBar.clearIcon` 主题 Token。传 `null` 可隐藏图标但保留清除按钮。 |
| `onClear` | `() => void` | 无 | 清除动作后触发。 |
| `showCancel` | `boolean` | `false` | 显示取消操作。 |
| `cancelText` | `string` | `'取消'` | 取消按钮文案。 |
| `onCancel` | `() => void` | 无 | 点击取消时触发。 |
| `onSubmit` | `(value: string) => void` | 无 | 键盘提交时以最新文本触发。 |
| `onSubmitEditing` | `TextInputProps` 回调 | 无 | 保留并在 `onSubmit` 之后调用；默认 `returnKeyType="search"`。 |
| `readOnly` | `boolean` | `false` | 阻止编辑与键盘输入，改用单行文本显示并在尾部省略溢出内容；提供 `onPress` 时内容区作为按钮响应点击。 |
| `onPress` | `Pressable` 回调 | 无 | 只读内容点击回调（含居中只读胶囊）。 |
| `prefix` | `ReactNode \| false` | 搜索图标 | 自定义前置内容；传 `null` 或 `false` 隐藏默认图标。 |
| `suffix` | `ReactNode \| false` | 无 | 自定义后置内容。 |
| `disabled` | `boolean` | `false` | 禁用编辑、清除、取消与只读点击，并同步无障碍禁用状态。 |
| `ref` | `SearchBarRef` | 无 | 暴露 `focus()`、`blur()`、`clear()`。 |
| `className` / `classNames` | `string` / `SearchBarClassNames` | 无 | 根节点与 `root`、`container`、`content`、`prefix`、`input`、`suffix`、`clear`、`cancel`、`cancelText` 插槽类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `SearchBarStyles` | 无 | `style` 作用于外层且优先于 `styles.root`。 |

SearchBar 继承 React Native `TextInput` 属性，如 `keyboardType`、`autoFocus`、`selection`、`onFocus`、`onBlur`、`accessibilityLabel`。`value`、`defaultValue`、`onChange`、`style`、`className` 使用 SearchBar 自身语义；`onChangeText` 仍然可用并接收原生文本字符串。

可编辑输入框默认 `accessibilityRole="search"` 并保留传入的 TextInput 无障碍属性。只读字段以一个可访问点击目标和单行文本呈现，存在 `onPress` 时默认角色为 `button`。清除与取消按钮使用按钮角色；清除按钮禁用状态下保持 `accessibilityState.disabled`。

## 样式与主题

`styles` 提供 `root`、`container`、`content`、`prefix`、`input`、`suffix`、`clear`、`cancel`、`cancelText` 语义插槽；`className` 作用于外层，`classNames` 接受同名插槽。

SearchBar 复用 Input 主题的高度、方形圆角与禁用透明度，并拥有独立的 `fontSize`、`cancelFontSize` 与 `clearIcon` Token。清除图标的优先级为 `clearIcon` 属性、`SearchBar.clearIcon` 主题 Token、内置关闭图标。背景、文本、弱化图标与取消颜色均使用主题语义色，自动适配 Light/Dark；占位色默认使用 `semantic.colorMuted`，`placeholderTextColor` 可显式覆盖；同时支持 `theme.singleLineTextInput` 单行输入适配器。

| Token                      | 默认值 | 说明                                   |
| -------------------------- | ------ | -------------------------------------- |
| `SearchBar.fontSize`       | `16`   | 搜索输入文本字号                       |
| `SearchBar.cancelFontSize` | `14`   | 取消操作字号                           |
| `SearchBar.clearIcon`      | 无     | 自定义清除按钮图标，类型为 `ReactNode` |

```tsx
import { ConfigProvider, Icon, SearchBar } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      Input: { height: 48, borderRadius: 6 },
      SearchBar: { clearIcon: <Icon name="CloseOutlined" size={16} accessible={false} /> },
    },
  }}
>
  <SearchBar shape="round" placeholder="Search" />
</ConfigProvider>
```
