# Popover 弹出面板

## 介绍

`Popover` 从触发项附近打开定位面板，可承载交互操作。支持方向与碰撞避让、箭头、受控显示、外部点击关闭、Android Back，以及滚动时跟随锚点。

## 引入

```tsx
import { Button, Popover, Text } from '@ftsukic/tsuki'
```

## 代码演示

```tsx
function Actions() {
  return (
    <Popover content={<Text>自定义菜单内容</Text>} placement="bottom-start" asChild>
      <Button>更多操作</Button>
    </Popover>
  )
}
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 触发内容。默认包裹可访问的 Pressable；`asChild` 为 `true` 时直接克隆子元素。 |
| `content` | `ReactNode` | 必填 | 面板内容。字符串和数字使用主题文字样式。 |
| `visible` | `boolean` | 非受控 | 受控可见状态。 |
| `defaultVisible` | `boolean` | `false` | 未传入 `visible` 时的初始状态。 |
| `onVisibleChange` | `(visible: boolean) => void` | — | 触发项、外部点击或 Back 请求状态变化时调用。 |
| `afterOpen`, `afterClose` | `() => void` | — | 进入或退出过渡完成时调用。 |
| `placement` | `PopoverPlacement` | `'bottom'` | 首选方向和对齐方式，可选 `top`、`bottom`、`left`、`right` 及 `-start` / `-end`；`'auto'` 选择可用空间较大的一侧。 |
| `offset` | `number` | `8` | 触发项与面板之间的 React Native 布局单位间距。 |
| `arrow` | `boolean` | `true` | 是否绘制指向触发项的方向箭头。 |
| `collisionPadding` | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` | 面板到根 Host 边缘的最小距离。 |
| `avoidCollisions` | `boolean` | `true` | 尽量翻转方向并将面板限制在 Host 范围内。 |
| `repositionKey` | `string \| number` | — | 改变该值可要求重新测量锚点，例如传入滚动偏移。 |
| `scrollBehavior` | `'follow' \| 'dismiss'` | `'follow'` | 祖先滚动时跟随锚点，或在滚动开始时关闭。 |
| `asChild` | `boolean` | `false` | 克隆单个子元素并合并 `onPress` 和无障碍状态，不额外添加 Pressable；可组合 `Button`。 |
| `closeOnPressOutside` | `boolean` | `true` | 是否显示透明全屏点击层，并在面板外点击时关闭。 |
| `closeOnBack` | `boolean` | `true` | 是否响应 Android Back 关闭请求。 |
| `disabled` | `boolean` | `false` | 禁用触发项按压。 |
| `initialFocusRef`, `returnFocusRef` | `RefObject<ComponentRef<typeof View> \| null>` | — | 打开和关闭时可选的无障碍焦点目标。 |
| `accessibilityLabel` | `string` | — | 触发按钮的无障碍标签。 |
| `accessibilityHint` | `string` | 自动生成 | 说明如何打开和关闭面板的提示。 |
| `className`, `style` | `string`, `StyleProp<ViewStyle>` | — | 设置触发容器样式。 |
| `classNames` | `PopoverClassNames` | — | `root`、`content`、`text`、`arrow` 槽位的 NativeWind 类。 |
| `styles` | `PopoverStyles` | — | `root`、`content`、`text`、`arrow` 槽位的 React Native 样式。 |
| `testID` | `string` | — | 触发容器的测试标识。 |

传入 `visible` 后，Popover 进入受控模式；需要在 `onVisibleChange` 中更新该值才能应用状态请求。默认外部点击层会拦截面板以外的触摸，直到面板关闭。将 `closeOnPressOutside` 设为 `false` 会移除该点击层，但触发项和面板仍可交互。

定位会将触发项和根 Host 的窗口坐标换算到根局部坐标，并在退出动画期间冻结最后位置，避免面板跳动。祖先使用 `FloatingScrollView` 或 `FloatingScrollScope` 时，`scrollBehavior="follow"` 会在 UI 线程跟随锚点，并在滚动结束时重新测量；`'dismiss'` 会在滚动开始时关闭。普通 ScrollView 可通过更新 `repositionKey` 请求重新测量。

## 样式与主题

面板使用 `colorSurfaceElevated`、`colorBorder` 和 `colorForeground` 语义 token。使用 `className` / `style` 设置触发容器；`classNames` 和 `styles` 可分别覆盖 `root`、`content`、`text`、`arrow` 四个语义槽位。箭头会从内容面板的背景和边框样式提取对应颜色。

## 无障碍

触发项提供按钮语义、展开状态、标签和操作提示。面板默认为模态层：外部区域会被拦截，Android Back 默认请求关闭。需要交互面板时，可用 `asChild` 组合按钮作为触发项，并为面板内操作提供清晰的标签。

## 边界与未支持 API

Popover 内容由调用方提供，不会自动生成菜单项或操作结果。受控模式下，状态回调只报告请求；调用方必须更新 `visible`。该组件没有独立的 Component Token。

## 示例

- [Fixture 总览](../../../../packages/tsuki/src/popover/__fixtures__/overview.tsx)
- [基础弹出面板](../../../../packages/tsuki/src/popover/__fixtures__/examples/basic.tsx)
- [交互内容](../../../../packages/tsuki/src/popover/__fixtures__/examples/interactive.tsx)
- [位置](../../../../packages/tsuki/src/popover/__fixtures__/examples/placements.tsx)
- [滚动与箭头](../../../../packages/tsuki/src/popover/__fixtures__/examples/scrolling.tsx)
- [主题与 NativeWind](../../../../packages/tsuki/src/popover/__fixtures__/examples/theme.tsx)
