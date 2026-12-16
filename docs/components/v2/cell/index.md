# Cell 单元格

Cell 用一行展示标题、说明、值及可选附件。CellGroup 将相关行组合在共享表面内，支持分组标题、额外信息、内缩和分隔线。

## 引入

```tsx
import { Cell, CellGroup, Icon } from '@ftsukic/tsuki'
import type { CellProps, CellGroupProps } from '@ftsukic/tsuki'

;<CellGroup inset title="账户" extra="个人资料">
  <Cell title="姓名" value="Taylor" />
  <Cell title="隐私" leading={<Icon name="InfoCircleOutlined" />} showArrow onPress={openPrivacy} />
</CellGroup>
```

`Cell`、`CellGroup` 及其 props 和样式类型均从 `@ftsukic/tsuki` 包入口导出。`Cell.Group` 是 `CellGroup` 的静态成员别名。

## 代码演示

- [全部示例](../../../../packages/tsuki/src/cell/__fixtures__/overview.tsx)
- [基础单元格](../../../../packages/tsuki/src/cell/__fixtures__/examples/basic.tsx)
- [内容组合](../../../../packages/tsuki/src/cell/__fixtures__/examples/composition.tsx)
- [水平布局](../../../../packages/tsuki/src/cell/__fixtures__/examples/horizontal.tsx)
- [垂直布局](../../../../packages/tsuki/src/cell/__fixtures__/examples/vertical.tsx)
- [前置内容](../../../../packages/tsuki/src/cell/__fixtures__/examples/leading.tsx)
- [说明文字](../../../../packages/tsuki/src/cell/__fixtures__/examples/description.tsx)
- [标题附加内容](../../../../packages/tsuki/src/cell/__fixtures__/examples/title-extra.tsx)
- [值附加内容](../../../../packages/tsuki/src/cell/__fixtures__/examples/value-extra.tsx)
- [必填标记](../../../../packages/tsuki/src/cell/__fixtures__/examples/required.tsx)
- [四种箭头方向](../../../../packages/tsuki/src/cell/__fixtures__/examples/arrow.tsx)
- [交互计数](../../../../packages/tsuki/src/cell/__fixtures__/examples/interactive.tsx)
- [禁用与按压阻止](../../../../packages/tsuki/src/cell/__fixtures__/examples/disabled.tsx)
- [垂直居中](../../../../packages/tsuki/src/cell/__fixtures__/examples/center.tsx)
- [行分隔线](../../../../packages/tsuki/src/cell/__fixtures__/examples/divider.tsx)
- [单元格分组](../../../../packages/tsuki/src/cell/__fixtures__/examples/group.tsx)
- [分组标题](../../../../packages/tsuki/src/cell/__fixtures__/examples/group-title.tsx)
- [缩进分组](../../../../packages/tsuki/src/cell/__fixtures__/examples/group-inset.tsx)
- [大号尺寸](../../../../packages/tsuki/src/cell/__fixtures__/examples/large.tsx)
- [长内容截断](../../../../packages/tsuki/src/cell/__fixtures__/examples/long-content.tsx)
- [语义样式槽](../../../../packages/tsuki/src/cell/__fixtures__/examples/custom-class.tsx)
- [局部主题](../../../../packages/tsuki/src/cell/__fixtures__/examples/theme.tsx)

## API

### Cell

`CellProps` 继承 React Native `PressableProps`，但组件自行定义内容、根 `style` 和类名插槽。Cell 没有任意 `children` API；请使用下表中的内容属性。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `ReactNode` | — | 主标题。字符串和数字由 Tsuki Text 渲染。 |
| `titleExtra` | `ReactNode` | — | 标题行内的补充内容。 |
| `description` | `ReactNode` | — | 标题下方的辅助内容。 |
| `value` | `ReactNode` | — | 主要值；字符串和数字由 Tsuki Text 渲染。 |
| `valueExtra` | `ReactNode` | — | 值旁的补充内容。 |
| `leading` | `ReactNode` | — | 主内容前的内容区域。 |
| `trailing` | `ReactNode` | — | 主内容后的尾随区域。 |
| `vertical` | `boolean` | `false` | 将标题和数值改为上下排列。此时默认 `valueAlign` 为 `'left'`。 |
| `center` | `boolean` | `false` | 沿交叉轴居中排列外层行内容。 |
| `valueAlign` | `'left' \| 'center' \| 'right'` | 水平布局为 `'right'`，垂直布局为 `'left'` | 设置值文字对齐方式。 |
| `showArrow` | `boolean` | `false` | 显示导航箭头。 |
| `arrowDirection` | `CellArrowDirection` | `'right'` | 箭头方向：`'left'`、`'up'`、`'right'` 或 `'down'`。 |
| `size` | `CellSize` | `'normal'` | 使用 `'large'` 可增加最小行高、文字尺寸和垂直内边距。 |
| `titleLines` | `number` | — | 限制自动渲染标题的行数。自定义节点自行控制截断。 |
| `valueLines` | `number` | — | 限制自动渲染值的行数。自定义节点自行控制截断。 |
| `required` | `boolean` | `false` | 在标题前显示语义危险色星号标记。 |
| `clickable` | `boolean` | 自动推断 | 未指定时，`onPress` 或 `onLongPress` 存在即启用交互。显式 `false` 使用 View 并抑制按压回调。 |
| `disabled` | `boolean` | `false` | 交互行禁用按压并设置无障碍 disabled 状态。 |
| `border` | `boolean` | `true` | 控制此行分隔线是否可见；设为 `false` 时即使 `divider` 为真也不绘制。 |
| `divider` | `boolean` | 独立行不显示；分组内除末行外显示 | 显式指定时覆盖分组位置决定的自动分隔。 |
| `onPress`、`onLongPress` | `PressableProps` 对应回调 | — | 触发交互行；其他按压和无障碍属性也由 PressableProps 继承。 |
| `className` | `string` | — | 根节点类名。Cell 的水平内边距位于 `container` 插槽。 |
| `classNames` | `CellClassNames` | — | `root`、`container`、文字、附件、箭头和分隔线插槽类名。 |
| `style` | `StyleProp<ViewStyle>` | — | 根 View 或 Pressable 的原生样式。 |
| `styles` | `CellStyles` | — | 具名 View 与 Text 插槽的原生样式。 |
| 其他 Pressable 属性 | `PressableProps` 中的 React Native 属性 | 依原生属性 | 会传递给交互根节点；非交互行仍使用 View。 |

### CellGroup

`CellGroupProps` 继承 React Native `ViewProps`。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 按顺序渲染 Cell 和其他节点；数组与 Fragment 会被展开。 |
| `title` | `ReactNode` | — | 分组标题。 |
| `extra` | `ReactNode` | — | 标题行右侧的补充内容。 |
| `inset` | `boolean` | `false` | 使用主题水平边距；内缩时主体带圆角和裁剪。 |
| `border` | `boolean` | `true` | 控制分组外围边框或上下边界线；各 Cell 行分隔仍由 Cell 自己控制。 |
| `className` | `string` | — | 根 View 类名。 |
| `classNames` | `CellGroupClassNames` | — | `root`、`header`、`title`、`extraContainer`、`extra` 和 `body` 插槽类名。 |
| `style` | `ViewProps['style']` | — | 根 View 原生样式。 |
| `styles` | `CellGroupStyles` | — | 分组具名 View 与文字插槽的原生样式。 |
| 其他 View 属性 | `ViewProps` 中的 React Native 属性 | 依原生属性 | 传递给分组根 View。 |

公开类型还有 `CellClassNames`、`CellStyles`、`CellGroupClassNames`、`CellGroupStyles`、`CellArrowDirection` 和 `CellSize`。Cell 的 ref 在非交互模式指向 View，交互模式指向 Pressable；CellGroup 的 ref 指向根 View。

## 主题定制

通过 `TsukiProvider` 或 `ConfigProvider` 覆盖 `theme.components.Cell`。所有 `CellThemeTokens` 默认值如下；`dividerWidth` 的主题默认使用 `StyleSheet.hairlineWidth`。

| Token                         | 默认值                     | 说明                        |
| ----------------------------- | -------------------------- | --------------------------- |
| `paddingHorizontal`           | `16`                       | 行内容的水平内边距。        |
| `paddingVertical`             | `10`                       | normal 行内容的垂直内边距。 |
| `largePaddingVertical`        | `14`                       | large 行内容的垂直内边距。  |
| `minHeight`                   | `44`                       | normal 行最小高度。         |
| `largeMinHeight`              | `56`                       | large 行最小高度。          |
| `fontSize`                    | `14`                       | normal 主文字字号。         |
| `largeFontSize`               | `16`                       | large 主文字字号。          |
| `descriptionFontSize`         | `12`                       | 说明文字字号。              |
| `lineHeight`                  | `22`                       | 标题、值和一般内容行高。    |
| `descriptionLineHeight`       | `18`                       | 说明文字行高。              |
| `iconSize`                    | `16`                       | 单元格图标的主题尺寸。      |
| `gap`                         | `8`                        | 行内主内容的间距。          |
| `verticalGap`                 | `6`                        | 垂直布局中标题与值的间距。  |
| `titleExtraGap`               | `4`                        | 标题和标题附加内容的间距。  |
| `valueExtraGap`               | `4`                        | 值和数值附加内容的间距。    |
| `dividerWidth`                | `StyleSheet.hairlineWidth` | 行分隔线宽度。              |
| `groupTitlePaddingHorizontal` | `16`                       | 分组标题行的水平内边距。    |
| `groupTitlePaddingVertical`   | `10`                       | 分组标题行的垂直内边距。    |
| `groupInsetMarginHorizontal`  | `16`                       | 内缩分组的水平外边距。      |
| `groupRadius`                 | `12`                       | 内缩分组主体的圆角。        |
| `disabledOpacity`             | `0.4`                      | 禁用 Cell 的不透明度。      |

颜色使用语义主题值，包括表面、正文、次要文字、危险色标记与按压反馈。字号和 `lineHeight` / `descriptionLineHeight` 随全局 `typography.fontScale` 缩放；显式设置的 `CellThemeTokens` 字号或行高保留原值。NativeWind v4/v5 可通过对应 bridge 使用同一组 token。

## 无障碍

有 `onPress` 或 `onLongPress` 时 Cell 默认使用 `button` 角色；显式 `role` 或 `accessibilityRole` 可覆盖。禁用状态会写入 `accessibilityState.disabled`。箭头和分隔线对辅助技术隐藏。`required` 星号标记本身不可访问；若必填状态对使用者很重要，请在标题或无障碍标签中提供文字说明。

## 边界与未支持 API

分隔线按 `Cell.border={false}`、显式 `divider`、再按分组位置的顺序决定；独立 Cell 默认没有分隔线，分组内直接 Cell 的末行默认没有分隔线。CellGroup 的 `border={false}` 只隐藏外围边界，不会自动关闭各 Cell 的分隔线。

`className` 和 `style` 作用于根节点，`classNames` 与 `styles` 用于语义插槽；水平内边距在 `container` 上，因此应使用 `classNames.container` 或 `styles.container`。根 `style` 在根插槽样式之后应用，同一插槽的原生样式在该插槽类名之后应用。标题、值等字符串和数字会自动使用 Tsuki Text；自定义 React 节点应自行设置文字样式与截断行为。
