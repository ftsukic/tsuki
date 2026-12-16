# Tabs 标签页

`Tabs` 在一组标签之间切换，并只渲染当前选中标签的内容。它支持 `items` 配置和 `TabPane` 子组件两种写法。

- [组件预览：基础交互、三种外观、配置式标签、禁用态与主题样式。](../../../../packages/tsuki/src/tabs/__fixtures__/overview.tsx)

## 引入

```tsx
import { TabPane, Tabs } from '@ftsukic/tsuki'
```

也可以使用复合组件写法 `<Tabs.TabPane />`。

## 演示

- [基础用法：通过 `TabPane` 子组件关联标签与面板内容。](../../../../packages/tsuki/src/tabs/__fixtures__/examples/basic.tsx)
- [视觉类型：比较 `line`、`card` 和 `capsule`。](../../../../packages/tsuki/src/tabs/__fixtures__/examples/variants.tsx)
- [配置式标签与徽标：使用 `items` 并显示红点或数字徽标。](../../../../packages/tsuki/src/tabs/__fixtures__/examples/item-mode.tsx)
- [受控状态：由父组件维护 `value`。](../../../../packages/tsuki/src/tabs/__fixtures__/examples/controlled.tsx)
- [横向滚动：选中项会平滑滚动至可视区域中央。](../../../../packages/tsuki/src/tabs/__fixtures__/examples/scrollable.tsx)
- [禁用标签：标签保持可见，但不能被选择。](../../../../packages/tsuki/src/tabs/__fixtures__/examples/disabled.tsx)
- [主题与语义样式：通过 `ConfigProvider` 和 semantic slots 定制外观。](../../../../packages/tsuki/src/tabs/__fixtures__/examples/theme.tsx)

## API

### Tabs

`Tabs` 继承 React Native `ViewProps`，但由组件管理 `children` 和根 `style`。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `TabsItem[]` | — | 配置式标签列表；提供时优先于 `children`。每项包含 `value`、`label`，以及可选的 `children`、`badge`、`disabled`。 |
| `children` | `ReactNode` | — | 传入 `TabPane` 描述子；每个 `value` 应唯一。 |
| `value` | `string \| number` | — | 受控选中值。 |
| `defaultValue` | `string \| number` | 首个未禁用项 | 非受控初始值；若指定值不存在或已禁用，则选中首个未禁用项。 |
| `onChange` | `(value) => void` | — | 用户选择其他可用标签时调用；受控模式下由父组件更新 `value`。 |
| `type` | `'line' \| 'card' \| 'capsule'` | `'line'` | 标签栏外观。 |
| `scrollable` | `boolean` | `false` | 允许标签栏横向滚动，并在选择标签后将其滚动到中央。 |
| `disabled` | `boolean` | `false` | 禁用所有标签。 |
| `className` | `string` | — | 根节点的 NativeWind 类名，优先于 `classNames.root`。 |
| `classNames` | `TabsClassNames` | — | 根节点与语义 slot 的 NativeWind 类名。 |
| `style` | `StyleProp<ViewStyle>` | — | 根节点样式，优先于 `styles.root`。 |
| `styles` | `TabsStyles` | — | `root`、`tabList`、`tab`、`label`、`indicator`、`panel`、`badge` 的语义样式。 |
| 其他 View props | React Native `ViewProps` | — | 透传给根 View，例如 `testID`、`onLayout` 和无障碍属性。 |

`value` 已提供时为受控模式；否则使用 `defaultValue` 和内部状态。重复选择当前标签、选择禁用标签或整体禁用时不会触发 `onChange`。受控值不匹配任何 `TabsItem` 时不会显示面板。

### TabPane 与 TabsItem

`TabPane` 是放在 `Tabs` 内的描述子，不会在 `Tabs` 外渲染独立内容。`TabsItem` 使用相同的数据字段供 `items` 使用。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string \| number` | 必填 | 标签的唯一值。 |
| `label` | `ReactNode` | 必填 | 标签栏显示的内容。字符串和数字会由 Tsuki `Text` 渲染。 |
| `children` | `ReactNode` | — | 当前标签选中时显示的面板内容；未选中的面板不会挂载。 |
| `badge` | `ReactNode` | — | `true` 显示红点；字符串或数字显示红色徽标；其他节点原样显示。`false`、`null` 和 `undefined` 不显示。 |
| `disabled` | `boolean` | `false` | 禁用此标签。 |
| `accessibilityLabel` / `accessibilityHint` | `string` | — | 标签的无障碍名称和提示。 |
| `accessibilityState` | React Native Pressable state | — | 合并其他状态；`selected` 与 `disabled` 由 `Tabs` 管理。 |
| `nativeID` / `testID` | `string` | 自动生成 / 自动生成 | 原生标签 ID 和测试 ID。`nativeID` 也用于关联面板。 |
| `className` | `string` | — | 此标签按钮的 NativeWind 类名。 |
| `classNames` | `TabPaneClassNames` | — | 标签、文案、面板和徽标的 NativeWind 类名。 |
| `style` | `StyleProp<ViewStyle>` | — | 此标签按钮样式。 |
| `styles` | `TabPaneStyles` | — | 此标签的 `tab`、`label`、`panel`、`badge` 样式。 |

`TabsClassNames` 的 slot 为 `root`、`tabList`、`tab`、`label`、`indicator`、`panel`、`badge`；`TabsStyles` 对应这些 slot。`TabPaneClassNames` 与 `TabPaneStyles` 提供该标签可覆盖的 `tab`、`label`、`panel`、`badge` slot。普通字符串或数字 label 会应用 label 类名与样式；自定义 React 节点由调用方控制内部布局。

样式优先级为默认类名、`classNames`、`className`；内联样式中根 `style` 高于 `styles.root`，标签项的 `style` 高于项级 `styles.tab` 和共享 `styles.tab`。面板只渲染当前项，其 slot 样式由共享 `styles.panel` 与当前项 `styles.panel` 组合。

## 无障碍

标签列表使用 `tablist`，每个按钮使用 `tab`，活动面板使用 `tabpanel` 并通过 `accessibilityLabelledBy` 关联标签。每个标签的 `accessibilityState.selected` 和 `accessibilityState.disabled` 由当前选中值与禁用状态驱动。可通过 `nativeID` 为标签提供稳定 ID。

## 主题与动效

组件使用 `colorPrimary`、`colorPrimaryForeground`、`colorMuted`、`colorSurface`、`colorBorder` 和 `colorDanger` 等语义主题色，因此支持 light / dark scheme、`TsukiProvider` 与 `ConfigProvider`。`TabsThemeTokens.fontSize` 默认 `14`，`badgeFontSize` 默认 `10`，两者都会随全局 `typography.fontScale` 缩放。其他局部视觉细节可通过 `styles` 覆盖。

line 指示条由 Reanimated SharedValue 驱动，并遵循当前 `ThemeConfig.motion`：关闭动效或 Reduced Motion 生效时立即到达目标。滚动动画也按同一策略开启或关闭。

当前 API 不包含滑动手势切换或未选中面板的保留挂载选项。
