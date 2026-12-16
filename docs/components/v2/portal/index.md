# Portal 门户

## 介绍

`Portal` 将任意 React 内容渲染到最近 `TsukiProvider` 根节点的 Overlay Host，或同一根节点中的命名 `PortalHost`。它适合把内容放到局部视图之外，同时保留 React 节点关系。

## 引入

```tsx
import { Portal, PortalHost, Surface, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'
```

## 代码演示

命名 Host 是填满父视图的原生 View。为它提供有边界的父容器，可将传送内容限制在该区域：

```tsx
function Screen() {
  return (
    <View style={{ position: 'relative', minHeight: 160 }}>
      <PortalHost name="screen-overlay" />
      <Portal host="screen-overlay">
        <Surface bordered>
          <Text>内容渲染在本地 Host 的范围内</Text>
        </Surface>
      </Portal>
    </View>
  )
}
```

## API

### Portal

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 由目标 Host 渲染的内容。 |
| `host` | `string` | `'root'` | 目标 Host 名称。`root` 表示当前根节点默认 Host；其他名称必须对应已挂载的 `PortalHost`。 |

### PortalHost

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | 必填 | 当前 Tsuki 根节点内的 Host 名称。`root` 为保留名称；同名 Host 采用后挂载实例接管。 |
| `style` | `StyleProp<ViewStyle>` | 填满父视图 | 设置承载该 Host 的原生 View 布局。 |
| `testID` | `string` | `tsuki-portal-host-${name}` | Host 的测试标识。 |
| 其他 View 属性 | `ViewProps` | — | 支持 React Native View 属性，但不接受 `children` 和 `pointerEvents`；后者固定为 `box-none`。 |

挂载 `Portal` 时会创建条目，children 或 `host` 变化时更新该条目，所有者卸载时移除。更新不会改变同一 Host 中的堆叠顺序；后挂载的条目显示在先挂载条目上方。条目切换 Host 时，其 React 子节点可能重新挂载，子节点状态不保证保留。

命名 Host 使用独立于根 Overlay Host 的注册表。同一根内可短暂存在多个同名 Host，最近挂载实例负责渲染；实例卸载后按注册身份移除并恢复到仍挂载的上一个实例。不同根可以使用相同名称。Host 尚未挂载时，条目会等待并在 Host 恢复后显示，不会自动回退到根 Host。

## 样式与主题

命名 `PortalHost` 是 React Native View，不是全屏浮层。默认布局填满父视图，可通过 `style` 调整。父级裁剪、局部 `zIndex` 与 elevation，以及原生 Window 边界仍然生效。

Portal 内容使用其自身组件的 `style`、`styles`、主题 token、NativeWind 类和无障碍语义。`Portal` 本身没有 `style` prop，也没有组件级主题 token。最近的 Tsuki 主题（包括 `ConfigProvider` 覆盖）会桥接到 Portal 内容；其他应用 React Context 不会自动桥接。

## 无障碍

`Portal` 不提供遮罩、过渡、Android Back 处理或模态无障碍隔离。默认 Host 中，Portal 内容以外的触摸会继续传递。请在传送内容中的控件上提供适合的标签和操作语义。

## 边界与未支持 API

每个 Tsuki 根节点拥有独立 Registry 和 Host。Portal 不会自动成为模态层，也不提供默认关闭操作；显示交互层时，应由内容所有者提供明确的关闭控件和生命周期。

## 示例

- [Fixture 总览](../../../../packages/tsuki/src/portal/__fixtures__/overview.tsx)
- [基础 Portal](../../../../packages/tsuki/src/portal/__fixtures__/examples/basic.tsx)
- [多个 Portal](../../../../packages/tsuki/src/portal/__fixtures__/examples/multiple.tsx)
- [命名 Host](../../../../packages/tsuki/src/portal/__fixtures__/examples/named-host.tsx)
- [Host 生命周期](../../../../packages/tsuki/src/portal/__fixtures__/examples/host-lifecycle.tsx)
- [主题桥接](../../../../packages/tsuki/src/portal/__fixtures__/examples/theme.tsx)
