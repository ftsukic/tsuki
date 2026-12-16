# Collapse 折叠面板

## 介绍

`Collapse` 提供可展开/收起的折叠面板容器，支持多开与手风琴模式、受控/非受控状态、禁用项、左侧图标、右侧辅助文案、箭头旋转动画和自适应内容高度。`Collapse.Item` 与具名导出的 `CollapseItem` 是同一组件。

- [组件预览：Collapse 的多开、手风琴、禁用项和主题槽位示例。](../../../../packages/tsuki/src/collapse/__fixtures__/overview.tsx)

## 引入

```tsx
import { Collapse, CollapseItem } from '@ftsukic/tsuki'

export function FAQ() {
  return (
    <Collapse accordion defaultValue="shipping">
      <Collapse.Item name="shipping" title="配送政策">
        订单将在付款确认后两个工作日内发货。
      </Collapse.Item>
      <Collapse.Item name="returns" title="退货政策">
        未使用商品可在签收后 30 天内退回。
      </Collapse.Item>
    </Collapse>
  )
}
```

## 代码演示

- [多开折叠面板：独立展开多个面板，展示图标、辅助文案与自定义箭头显示。](../../../../packages/tsuki/src/collapse/__fixtures__/examples/basic.tsx)
- [手风琴模式：最多展开一项，再次点击当前项收起。](../../../../packages/tsuki/src/collapse/__fixtures__/examples/accordion.tsx)
- [禁用项与图标文案：禁用面板不可点击并降低不透明度。](../../../../packages/tsuki/src/collapse/__fixtures__/examples/disabled.tsx)
- [主题与语义槽位：覆盖 Collapse token、标题、辅助文案、主体与内容样式。](../../../../packages/tsuki/src/collapse/__fixtures__/examples/custom.tsx)

## API

### Collapse

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 面板内容；直接子级 `CollapseItem` 会被识别并自动插入相邻分隔线。 |
| `value` | `CollapseValue` | — | 受控展开值。传入后不会自行更新内部状态，只通过 `onChange` 报告请求值。 |
| `defaultValue` | `CollapseValue` | — | 非受控初始展开值。 |
| `accordion` | `boolean` | `false` | 手风琴模式：最多展开一项；再次点击展开项会收起。 |
| `bordered` | `boolean` | `true` | 容器上下与相邻面板之间显示 `StyleSheet.hairlineWidth` 的 `colorBorder` 分隔线。 |
| `onChange` | `(value: CollapseValue) => void` | — | 展开值变化回调；非手风琴模式返回 `CollapseName[]`，手风琴模式返回展开的 `CollapseName`，全部收起返回 `''`。 |
| `className` / `classNames` | `string` / `CollapseClassNames` | — | 根节点 NativeWind 类名；`CollapseSlot` 为 `root`。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `CollapseStyles` | — | 根节点样式，优先级为默认 < `classNames.root` / `className` < `styles.root` < `style`。 |
| 其他属性 | React Native `ViewProps` | — | 透传到根节点（含 `ref`、`testID`、无障碍与布局属性）。 |

`CollapseName` 为 `string | number`，`CollapseValue` 为 `CollapseName | readonly CollapseName[]`。手风琴模式接受标量或数组形式（数组只取首项作为当前展开项），收起时统一返回空字符串 `''`；非手风琴模式始终以数组返回，例如 `['first', 'second']` 或 `[]`。

### CollapseItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `CollapseName` | — | 面板唯一标识，用于受控/非受控值匹配。 |
| `title` | `ReactNode` | — | 标题内容；标量/数组文本安全包裹并应用标题字号行高，支持自定义节点。 |
| `value` | `ReactNode` | — | 标题行右侧辅助文案；标量文本使用 `contentFontSize` / `contentLineHeight` 与 `colorMuted`。 |
| `icon` | `ReactNode` | — | 左图标节点；标量图标使用 `iconSize` 与 `colorMuted` 渲染。 |
| `disabled` | `boolean` | `false` | 禁用点击并降低整体不透明度至 `0.4`。 |
| `showArrow` | `boolean` | `true` | 是否显示右侧箭头；箭头使用 Reanimated 在 `0deg` 与 `180deg` 间平滑旋转，受 `useMotionConfig` 控制。 |
| `children` | `ReactNode` | — | 展开内容，通过 `renderTextContent` 安全渲染；支持多行内容并按真实布局高度自适应测量，不会在实机上按固定高度裁切。 |
| `className` / `classNames` | `string` / `CollapseItemClassNames` | — | 根节点与 `root`、`header`、`leading`、`title`、`value`、`arrow`、`body`、`content` 插槽类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `CollapseItemStyles` | — | 根节点样式与命名插槽样式；根优先级为默认 < `classNames.root` / `className` < `styles.root` < `style`。 |
| 其他属性 | React Native `PressableProps` | — | 除 `children`、`disabled`、`onPress`、`style`、`className` 外透传到标题行 Pressable，包括 `testID`、无障碍属性、`onLongPress` 等。 |

`CollapseItemStyles` 中 `root`、`header`、`leading`、`arrow`、`body` 为 ViewStyle；`title`、`value`、`content` 为 TextStyle。`body` 为内容内层容器（负责水平/垂直内边距），`content` 为安全渲染子文本的默认文本样式。

标题行按钮默认 `accessibilityRole="button"`、`accessibilityState={{ expanded: active, disabled }}`，并在未显式提供时以标量 `title` 作为 `accessibilityLabel`。收起态内容从无障碍树隐藏且不响应触摸，展开态恢复；高度与透明度过渡基于 Reanimated 与 `useMotionValue`，遵循当前 Motion 策略（Reduced Motion / Motion 关闭时直接跳到终态）。

## 主题 Token

`CollapseThemeTokens` 可通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.Collapse` 覆盖。Light / Dark 默认值相同：

| Token               | 默认值 | 说明                                                   |
| ------------------- | ------ | ------------------------------------------------------ |
| `headerMinHeight`   | `48`   | 标题行最小高度                                         |
| `paddingHorizontal` | `16`   | 标题行与内容水平内边距，以及相邻分隔线左右 inset       |
| `paddingVertical`   | `12`   | 内容区域垂直内边距                                     |
| `titleFontSize`     | `15`   | 标题字号，随 `typography.fontScale` 缩放               |
| `titleLineHeight`   | `22`   | 标题行高，随 `typography.fontScale` 缩放               |
| `contentFontSize`   | `14`   | 内容与右侧辅助文案字号，随 `typography.fontScale` 缩放 |
| `contentLineHeight` | `20`   | 内容与右侧辅助文案行高，随 `typography.fontScale` 缩放 |
| `iconSize`          | `16`   | 左侧默认图标字号与箭头图标尺寸                         |
| `animationDuration` | `220`  | 展开/收起高度、透明度与箭头旋转动画时长（毫秒）        |

```tsx
import { Collapse, ConfigProvider } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      Collapse: { headerMinHeight: 56, titleFontSize: 16, animationDuration: 300 },
    },
  }}
>
  <Collapse defaultValue="one">
    <Collapse.Item name="one" title="面板一">
      内容
    </Collapse.Item>
  </Collapse>
</ConfigProvider>
```
