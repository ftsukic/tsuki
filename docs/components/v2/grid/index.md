# Grid 宫格

## 介绍

`Grid` 提供等宽列宫格布局，支持自定义列数、间距、正方形宫格、无间距 hairline 边框与带间距圆角卡片。`GridItem` 支持图标、文案、自定义内容、红点/数字/`99+` 角标以及点击态。`Grid.Item` 与具名导出的 `GridItem` 是同一组件。

- [组件预览：Grid 的默认 4 列、自定义列数与横向排列、带间距角标卡片、正方形宫格和主题覆写示例。](../../../../packages/tsuki/src/grid/__fixtures__/overview.tsx)

## 引入

```tsx
import { Grid } from '@ftsukic/tsuki'

export function Actions() {
  return (
    <Grid columnNum={4} gutter={12}>
      <Grid.Item icon="⌂" text="首页" />
      <Grid.Item icon="✉" text="消息" badge={120} />
    </Grid>
  )
}
```

## 代码演示

- [基础 4 列宫格：默认 hairline 边框、安全文本图标与点击计数。](../../../../packages/tsuki/src/grid/__fixtures__/examples/basic.tsx)
- [自定义列数与横向排列：3 列宫格 + 图标/文字横向布局。](../../../../packages/tsuki/src/grid/__fixtures__/examples/columns.tsx)
- [间距卡片与角标：带 `gutter` 的圆角卡片以及红点、数字、`99+` badge。](../../../../packages/tsuki/src/grid/__fixtures__/examples/gutter.tsx)
- [正方形宫格：使用 `square` 保持每格宽高比 1:1。](../../../../packages/tsuki/src/grid/__fixtures__/examples/square.tsx)
- [主题与语义槽位：覆盖 Grid token、根容器、图标、文案、角标与按压状态。](../../../../packages/tsuki/src/grid/__fixtures__/examples/custom.tsx)

## API

### Grid

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 宫格子项，通常为 `Grid.Item` / `GridItem`。 |
| `columnNum` | `number` | `4` | 列数。非有限值或非正值回退 `4`，其余向下取整且最小为 `1`。 |
| `gutter` | `number` | `0` | 网格项间距；负值或非有限值按 `0` 处理。`0` 时使用无间距 hairline 边框，`> 0` 时每格为独立圆角卡片。 |
| `square` | `boolean` | `false` | 为 `true` 时每个宫格项通过 `aspectRatio: 1` 保持正方形。 |
| `bordered` | `boolean` | `true` | 无 `gutter` 时在根节点顶部/左侧与每格右侧/底部绘制 hairline，避免相邻项双倍粗线；有 `gutter` 时每格显示 hairline 边框与圆角。 |
| `center` | `boolean` | `true` | 为 `true` 时内容在宫格内水平/垂直居中，为 `false` 时起始对齐。 |
| `direction` | `'vertical' \| 'horizontal'` | `'vertical'` | 图标与文案纵向或横向排列。 |
| `className` / `classNames` | `string` / `GridClassNames` | — | 根节点 NativeWind 类名；`GridSlot` 为 `root`。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `GridStyles` | — | 根节点样式，优先级为默认 < `classNames.root` / `className` < `styles.root` < `style`。 |
| 其他属性 | React Native `ViewProps` | — | 透传到根节点（含 `ref`、`testID` 与无障碍属性）。 |

网格使用等分百分比宽度与 `flexWrap: 'wrap'`，每个子项包裹层宽度/伸长为 `100 / columnNum` 百分比，并通过 `gutter / 2` 的内边距形成间距，确保 Android/iOS 下多列严格对齐不意外换行。

### GridItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | — | 图标内容；标量文本应用 `iconSize` 字号/行高与 `colorForeground`。 |
| `text` | `ReactNode` | — | 文案内容；通过 `renderTextContent` 安全包裹标量/数组文本。 |
| `badge` | `number \| string \| boolean` | — | `true` 显示红点；数字 `> 0` 显示数值，超过 `badgeMax` 显示 `${badgeMax}+`；`<= 0` 或非有限数值隐藏；非空字符串原样显示。 |
| `badgeMax` | `number` | `99` | 数值角标上限；无效值回退 `99`。 |
| `disabled` | `boolean` | `false` | 禁止点击并降低不透明度至 `0.4`。 |
| `onPress` | `PressableProps['onPress']` | — | 提供时渲染为可交互 `Pressable`，默认 `accessibilityRole="button"`、`accessibilityState={{ disabled }}` 并带按下 `opacity` 轻反馈；未提供时渲染静态 `View`。 |
| `children` | `ReactNode` | — | 自定义内容，优先于 `icon` + `text`，通过 `renderTextContent` 安全渲染。 |
| `className` / `classNames` | `string` / `GridItemClassNames` | — | 根节点与 `root`、`content`、`icon`、`text`、`badge` 语义插槽类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `GridItemStyles` | — | 根节点样式与命名插槽样式；根优先级为默认 < `classNames.root` / `className` < `styles.root` < `style`。 |
| 其他属性 | React Native `PressableProps` | — | 透传到根节点（含 `ref`、`testID`、长按与无障碍属性）。 |

`GridItemStyles` 中 `root`、`content`、`icon`、`badge` 为 ViewStyle，`text` 为 TextStyle。默认背景色使用 `semantic.colorSurfaceElevated`；文案字号/行高来自 `theme.components.Grid.fontSize` / `lineHeight` 并继承 `typography.fontFamily`。

## 主题 Token

`GridThemeTokens` 可通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.Grid` 覆盖。Light / Dark 默认值相同：

| Token               | 默认值 | 说明                                     |
| ------------------- | ------ | ---------------------------------------- |
| `paddingHorizontal` | `8`    | 宫格项水平内边距                         |
| `paddingVertical`   | `16`   | 宫格项垂直内边距                         |
| `iconSize`          | `24`   | 标量图标字号/行高                        |
| `fontSize`          | `12`   | 文案字号，随 `typography.fontScale` 缩放 |
| `lineHeight`        | `16`   | 文案行高，随 `typography.fontScale` 缩放 |
| `gap`               | `6`    | 图标与文案间距                           |
| `borderRadius`      | `8`    | 带 `gutter` 卡片圆角                     |

```tsx
import { ConfigProvider, Grid } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{ components: { Grid: { iconSize: 22, fontSize: 13, gap: 4, borderRadius: 14 } } }}
>
  <Grid columnNum={4} gutter={8}>
    <Grid.Item icon="⌂" text="首页" />
  </Grid>
</ConfigProvider>
```
