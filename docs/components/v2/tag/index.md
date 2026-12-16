# Tag 标签

## 介绍

Tag 用于展示分类、状态或轻量筛选项。它支持实心、柔和、描边三种变体，五种语义色、三种尺寸、三种形状，也可以作为可点击或可关闭的标签。

- [组件预览：Tag 的变体、语义色、尺寸、形状和交互示例。](../../../../packages/tsuki/src/tag/__fixtures__/overview.tsx)

## 引入

```tsx
import { Tag } from '@ftsukic/tsuki'
```

## 代码演示

- [基础标签：展示默认标签和五种语义色。](../../../../packages/tsuki/src/tag/__fixtures__/examples/basic.tsx)
- [变体与语义色：比较 solid、soft、outline 与各 tone。](../../../../packages/tsuki/src/tag/__fixtures__/examples/variants.tsx)
- [尺寸与形状：比较 small、medium、large 和 square、fillet、round。](../../../../packages/tsuki/src/tag/__fixtures__/examples/sizes-and-shapes.tsx)
- [交互：展示点击计数、关闭和禁用状态。](../../../../packages/tsuki/src/tag/__fixtures__/examples/interaction.tsx)
- [图标与语义样式：组合 icon、classNames 和自定义内容。](../../../../packages/tsuki/src/tag/__fixtures__/examples/semantic-styles.tsx)

## API

### Tag

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| children | `ReactNode` | — | 标签内容。字符串和数字由 Tsuki `Text` 渲染；其他 React 节点按原样渲染。 |
| variant | `'solid' \| 'soft' \| 'outline'` | `'solid'` | 实心、柔和或描边外观。 |
| tone | `'primary' \| 'success' \| 'warning' \| 'danger' \| 'neutral'` | `'primary'` | 语义色，来自当前 theme 的语义颜色。 |
| size | `'small' \| 'medium' \| 'large'` | `'medium'` | 标签尺寸。 |
| shape | `'square' \| 'round' \| 'fillet'` | `'fillet'` | 方角、胶囊或小圆角形状。 |
| icon | `ReactNode` | — | 标签内容前的图标节点。图标容器对无障碍隐藏。 |
| closable | `boolean` | `false` | 显示关闭按钮。卸载标签由调用方根据 `onClose` 更新状态。 |
| onClose | `(event: GestureResponderEvent) => void` | — | 点击关闭按钮时调用；事件停止向外层标签冒泡。 |
| closeAccessibilityLabel | `string` | `'Remove tag'` | 关闭按钮的无障碍名称。 |
| disabled | `boolean` | `false` | 禁止标签点击和关闭操作，并显示禁用透明度。 |
| onPress | `PressableProps['onPress']` | — | 标签点击回调；提供时默认无障碍角色为 `button`。 |
| className | `string` | — | 根节点 NativeWind 类名，优先于默认类与 `classNames.root`。 |
| classNames | `TagClassNames` | — | `root`、`content`、`icon`、`close`、`closeIcon` 的 NativeWind 类名。 |
| style | `StyleProp<ViewStyle>` | — | 根 Pressable 的原生样式，优先于 `styles.root` 和变体样式。 |
| styles | `TagStyles` | — | `root`、`content`、`icon`、`close`、`closeIcon` 语义样式；根优先级为变体样式、`styles.root`、`style`。 |
| 其他属性 | React Native `PressableProps` | — | 继承 Pressable 属性，包括 accessibility、testID、触摸事件、hitSlop 与 ref；组件管理 `children`、`disabled` 和 `style`。 |

关闭按钮默认使用无障碍角色 `button` 和名称 `Remove tag`。标签可点击时默认角色为 `button`；否则保留调用方提供的角色或平台默认语义。禁用时根节点及关闭按钮均带 `accessibilityState.disabled`。

```tsx
<Tag tone="success" variant="soft" icon={<StatusIcon />}>
  Synced
</Tag>

<Tag closable onClose={() => setVisible(false)}>
  Removable
</Tag>
```

## 主题

Tag 读取当前 `TsukiProvider` 或 `ConfigProvider` 的语义色，因此支持 light/dark scheme 和局部语义 token 覆盖。`primary`、`success`、`warning`、`danger`、`neutral` 分别映射到 `colorPrimary`、`colorSuccess`、`colorWarning`、`colorDanger`、`colorMuted`；`soft` 使用对应颜色的半透明背景，`outline` 使用透明背景和语义色边框。

Tag 提供 `fontSizeSmall: 11`、`fontSize: 12` 和 `fontSizeLarge: 14` 三个字号 token。Token 会同步驱动字号和动态行高；全局 `typography.fontScale` 同样会缩放它们。尺寸、间距、颜色和形状仍可通过 `style`、`styles`、`className` 或 `classNames` 覆盖。
