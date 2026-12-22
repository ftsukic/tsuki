# ActionBar 底部操作栏

## 介绍

`ActionBar` 是固定在页面容器底部的通用操作栏，适合表单、详情页和自定义面板等场景。它将子元素按横向排列，常见用法是直接放入 `Button`；它不提供导航 Tab 或业务操作状态。

- [组件预览：基础操作栏与自定义主题样式。](../../../../packages/tsuki/src/action-bar/__fixtures__/overview.tsx)

## 引入

```tsx
import { ActionBar, Button } from '@ftsukic/tsuki'

export function FormActions() {
  return (
    <ActionBar>
      <Button variant="secondary" style={{ flex: 1 }}>
        取消
      </Button>
      <Button style={{ flex: 1 }}>保存</Button>
    </ActionBar>
  )
}
```

## 代码演示

- [基础操作栏：在相对定位的页面容器底部并排放置操作按钮。](../../../../packages/tsuki/src/action-bar/__fixtures__/examples/basic.tsx)
- [主题与语义槽位：覆盖主题 token、关闭边框、启用阴影并自定义插槽样式。](../../../../packages/tsuki/src/action-bar/__fixtures__/examples/custom.tsx)

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 横向排列的任意 React 内容；字符串、数字及嵌套基本文本会安全放入文本组件。 |
| `safeAreaInsetBottom` | `boolean` | `true` | 将 `SafeAreaInsetsContext.bottom` 加到主题 `paddingBottom`；没有 Provider 时安全区增量为 `0`。 |
| `bordered` | `boolean` | `true` | 在顶部绘制 `StyleSheet.hairlineWidth` 的主题 `borderColor` 分隔线。 |
| `shadow` | `boolean` | `false` | 显示轻微顶部阴影（iOS shadow、Android elevation）。 |
| `gap` | `number` | `12` | 内容之间的横向间距；默认读取 `theme.components.ActionBar.gap`。负数或非有限值回退到主题值。 |
| `backgroundColor` | `ColorValue` | `theme.components.ActionBar.backgroundColor` | 根节点背景色覆盖。 |
| `className` / `classNames` | `string` / `ActionBarClassNames` | — | `className` 映射根槽位；`classNames` 支持 `root` 与 `content`。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `ActionBarStyles` | — | `style` 映射根节点；`styles` 支持 `root` 与 `content`。 |
| 其他属性 | React Native `ViewProps` | — | 透传到根节点，包括 `testID`、无障碍属性、事件和 `ref`；组件管理 `children`、`style` 与 `className`。 |

根节点使用 `position: 'absolute'`、`left/right/bottom: 0`，应放在 `position: 'relative'` 的页面容器中，并与滚动内容保持 sibling 关系。页面内容需要自行预留底部空间。根节点的水平、上方和基础下方内边距由 ActionBar 主题 token 提供，安全区增量在基础下方内边距之上。内部 `content` 槽位默认按行居中排列。样式优先级为：主题默认样式 < `classNames.<slot>` / `className` < `styles.<slot>` < `style`（仅 root）。

## 主题 Token

通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.ActionBar` 覆盖。默认背景和边框颜色分别跟随 Arco Design Mobile 的浅色与深色表面配色。

| Token | Light 默认值 | Dark 默认值 | 说明 |
| --- | --- | --- | --- |
| `backgroundColor` | `#ffffff` | `#2E2E30` | 操作栏背景色。 |
| `borderColor` | `#E5E6EB` | `#3A3A3C` | 顶部分隔线颜色。 |
| `paddingHorizontal` | `16` | `16` | 根节点水平内边距。 |
| `paddingTop` | `8` | `8` | 根节点上方内边距。 |
| `paddingBottom` | `8` | `8` | 根节点基础下方内边距；启用安全区时另加底部 inset。 |
| `gap` | `12` | `12` | `content` 子元素横向间距。 |

## 无障碍与边界

- `ActionBar` 根节点是普通 `View` 容器并透传 `ViewProps`；子按钮保持各自的焦点、标签与交互语义。
- `ActionBar` 不预设按钮顺序、宽度或业务状态。可通过子元素样式设置按钮等宽、添加说明文字或自定义内容。
- 它固定于最近的相对定位父容器底部，不会自动调整滚动内容、键盘或页面导航布局。
