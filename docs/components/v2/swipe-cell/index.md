# SwipeCell 滑动单元格

## 概述

`SwipeCell` 是正式 Tsuki v2 组件，用于横向滑动露出左右操作按钮，支持 `SwipeCellGroup` 单开互斥、命令式 `open` / `close`、`closeOnActionPress`、`disabled`、内容位移限制、Motion 配置、语义 Slots 与主题 Token。当前实现基于 RNGH `Gesture.Pan()` 与 Reanimated `SharedValue`，并完整保持 beta.1 的 `actions` / `leftActions` / `rightActions` / `leftAction` / `rightAction` / `label` 等向后兼容接口。

- [查看预览：右滑操作、左右双向、分组互斥与自定义主题](../../../../packages/tsuki/src/swipe-cell/__fixtures__/overview.tsx)

## 示例

```tsx
import { SwipeCell, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export function InboxRow() {
  return (
    <SwipeCell
      closeOnActionPress
      rightActions={[{ key: 'delete', text: 'Delete', color: 'danger' }]}
    >
      <View style={{ padding: 16 }}>
        <Text>Team announcement</Text>
      </View>
    </SwipeCell>
  )
}
```

使用手势前，宿主应用需要提供 `GestureHandlerRootView`。

## 典型示例

- [右滑操作：多个右侧操作项与旧 `label` 字段兼容](../../../../packages/tsuki/src/swipe-cell/__fixtures__/examples/basic.tsx)
- [左右双向操作：左侧置顶与右侧删除](../../../../packages/tsuki/src/swipe-cell/__fixtures__/examples/left-right.tsx)
- [分组互斥：`SwipeCellGroup` 中同一时间只保留一个展开项](../../../../packages/tsuki/src/swipe-cell/__fixtures__/examples/group.tsx)
- [Ref 控制与自定义主题：`open` / `close`、Token 与语义插槽覆写](../../../../packages/tsuki/src/swipe-cell/__fixtures__/examples/custom.tsx)

## API

### SwipeCell

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | 无 | 单元格内容，经 `renderTextContent` 安全渲染。 |
| `actions` / `rightActions` | `SwipeCellActionItem[]` | 无 | 右侧操作项列表；`actions` 作为右侧操作兼容别名。 |
| `leftActions` | `SwipeCellActionItem[]` | 无 | 左侧操作项列表。 |
| `leftAction` / `rightAction` | `ReactNode` | 无 | 单操作兼容写法。 |
| `onLeftActionPress` / `onRightActionPress` | `PressableProps['onPress']` | 无 | 单操作兼容回调。 |
| `closeOnActionPress` | `boolean` | `true` | 点击操作项后自动关闭当前行。 |
| `overshoot` | `boolean` | `false` | 超出已测量操作宽度时是否应用阻尼回弹。 |
| `contentDragLimit` | `number` | 无 | 内容区域最大位移限制（点）。 |
| `disabled` | `boolean` | `false` | 禁用 Pan 手势与 `open()`，并保持内容关闭状态。 |
| `id` | `string` | 自动生成 | 在同一 `SwipeCellGroup` 中用于互斥协调的稳定标识。 |
| `className` / `classNames` | `string` / `SwipeCellClassNames` | 无 | 根节点与语义槽位 `root`、`content`、`actions`、`action`、`actionLabel` 的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `SwipeCellStyles` | 无 | 样式覆写；`SwipeCellSemanticStyles` 作为兼容别名保留。 |
| `onOpenStart` / `onOpen` / `onClose` | `() => void` | 无 | 开始打开、已展开、已关闭回调。 |
| 其他属性 | React Native `ViewProps` | 无 | 透传到根 View（如 `testID`、`accessibilityState`）。 |

### SwipeCellActionItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `key` | `Key` | 索引 | 操作项 Key。 |
| `text` | `ReactNode` | 无 | 操作项文案；旧 `label` 字段仍兼容。 |
| `color` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `'danger'` 背景 | 语义操作背景色；`default` 使用 `colorFillStrong`。 |
| `backgroundColor` / `textColor` | `ColorValue` | 由 `color` 与语义前景色决定 | 自定义背景色/文字色。 |
| `width` | `number` | 由内容决定 | 操作项固定宽度。 |
| `disabled` | `boolean` | `false` | 禁用该操作按钮。 |
| `onPress` | `PressableProps['onPress']` | 无 | 点击操作回调。 |

### SwipeCellRef

- `open(side?: 'left' | 'right')`：打开指定侧操作区域，默认 `'right'`；尚未测量宽度时会等待测量完成后打开；`disabled` 时忽略。
- `close()`：关闭当前单元格。
- `measure?(callback)`：转发根 View 的原生坐标测量。

### SwipeCellGroup

`SwipeCellGroup` 通过 context 注册组内单元格；任一行开始打开时会关闭组内其他已打开行，实现单开互斥。

### 无障碍与动效

- 每个操作项均为 `accessibilityRole="button"`，隐藏侧的操作区域从无障碍树隐藏并禁止指针事件。
- 停靠时长来自 `theme.components.SwipeCell.animationDuration` 并结合 `useMotionConfig()`；Reduced Motion、Motion 关闭或 `durationScale <= 0` 时立即落位而不调用 `withTiming`。

## 主题 Token

`SwipeCellThemeTokens` 通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.SwipeCell` 覆写。Light / Dark 默认值相同，字号与行高自动随 `typography.fontScale` 缩放。

| Token                     | 默认值 | 说明                                               |
| ------------------------- | ------ | -------------------------------------------------- |
| `actionMinWidth`          | `72`   | 操作项最小宽度                                     |
| `actionPaddingHorizontal` | `16`   | 操作项水平内边距                                   |
| `actionFontSize`          | `15`   | 操作文案字号（随 `fontScale` 缩放）                |
| `actionLineHeight`        | `22`   | 操作文案行高（随 `fontScale` 缩放）                |
| `animationDuration`       | `200`  | 展开/关闭动画时长（毫秒），受 `durationScale` 缩放 |

```tsx
import { ConfigProvider, SwipeCell } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      SwipeCell: {
        actionMinWidth: 88,
        actionPaddingHorizontal: 20,
        actionFontSize: 14,
        actionLineHeight: 20,
        animationDuration: 160,
      },
    },
  }}
>
  <SwipeCell rightActions={[{ key: 'delete', text: '删除', color: 'danger' }]} />
</ConfigProvider>
```
