# Icon 图标

Icon 通过内置名称或 Ant Design SVG 定义渲染矢量图标。它读取当前 Tsuki 主题的语义颜色，并支持静态展示、双色配色、旋转和按压交互。

## 引入

```tsx
import { Icon } from '@ftsukic/tsuki'
import type { IconDefinition, IconName, IconProps } from '@ftsukic/tsuki'

;<Icon name="CheckOutlined" accessibilityLabel="已完成" />
```

## 代码演示

- [全部示例](../../../../packages/tsuki/src/icon/__fixtures__/overview.tsx)
- [内置图标](../../../../packages/tsuki/src/icon/__fixtures__/examples/basic.tsx)
- [尺寸](../../../../packages/tsuki/src/icon/__fixtures__/examples/sizes.tsx)
- [颜色](../../../../packages/tsuki/src/icon/__fixtures__/examples/colors.tsx)
- [双色图标](../../../../packages/tsuki/src/icon/__fixtures__/examples/two-tone.tsx)
- [自定义定义](../../../../packages/tsuki/src/icon/__fixtures__/examples/custom.tsx)
- [交互与禁用](../../../../packages/tsuki/src/icon/__fixtures__/examples/interactive.tsx)

## API

`IconProps` 继承 React Native `ViewProps`（不包括 `children`），并增加图标、颜色、SVG 样式和可选按压行为。无效的内置名称不渲染内容。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `IconName \| IconDefinition` | 必填 | 内置名称或 Ant Design 兼容的 SVG AST 定义。 |
| `size` | `number` | `24` | SVG 宽度和高度，单位为 dp。 |
| `color` | `ColorValue` | `semantic.colorForeground` | SVG 主色；也影响 `currentColor`。 |
| `twoToneColor` | `ColorValue \| readonly [ColorValue, ColorValue]` | `semantic.colorMuted` 次色 | 单个颜色设置次色；二元组依次指定主色和次色。传入二元组时优先于 `color`。 |
| `rotation` | `number` | — | SVG 旋转角度，单位为度。 |
| `svgStyle` | `SvgProps['style']` | — | 作用于 SVG 的样式，在旋转变换之后合并。 |
| `onPress` | `PressableProps['onPress']` | — | 提供时根节点改为 React Native Pressable。 |
| `disabled` | `boolean` | `false` | 交互模式下阻止按压并设置 disabled 无障碍状态。 |
| `touchableSize` | `number` | `44` | 交互图标的目标尺寸；当它大于 SVG 时会计算默认 `hitSlop`。 |
| `hitSlop` | `PressableProps['hitSlop']` | 按目标与 SVG 尺寸差值计算 | 显式设置时优先于自动扩展区域。 |
| `className` | `string` | — | 根 View 或 Pressable 的 NativeWind 类名。 |
| `style` | `ViewProps['style']` | — | 根容器原生样式。 |
| `accessibilityLabel` | `string` | — | 根节点的无障碍名称；静态图标据此默认决定 `accessible`。 |
| `accessibilityRole` | `ViewProps['accessibilityRole']` | 交互模式为 `'button'` | 根节点无障碍角色，可由调用方覆盖。 |

内置 `IconName` 包括 `ArrowLeftOutlined`、`CheckCircleOutlined`、`CheckCircleTwoTone`、`CheckOutlined`、`CloseCircleFilled`、`CloseCircleOutlined`、`CloseOutlined`、`DeleteOutlined`、`DownOutlined`、`ExclamationCircleOutlined`、`ExclamationOutlined`、`EyeInvisibleOutlined`、`EyeOutlined`、`InfoCircleOutlined`、`LeftOutlined`、`MinusOutlined`、`PlusOutlined`、`RightOutlined` 和 `SearchOutlined`。`IconDefinition` 支持静态 AST，也支持 Ant Design 图标包使用的函数式定义。

公开类型为 `IconProps`、`IconName` 和 `IconDefinition`。ref 指向根节点：没有 `onPress` 时是 View，提供 `onPress` 时是 Pressable。

## 主题定制

未传 `color` 时主色取 `semantic.colorForeground`，未传双色次色时取 `semantic.colorMuted`。可通过 `TsukiProvider` 或局部 `ConfigProvider` 调整语义 token。Icon 没有独立的组件主题 token。

## 无障碍

静态图标默认在提供 `accessibilityLabel` 时设为可访问，调用方仍可显式覆盖 `accessible`。交互图标默认使用 `button` 角色，请提供描述操作的标签；禁用时更新 `accessibilityState.disabled`。SVG 内部不可访问并忽略指针事件，交互由根节点承载。

## 边界与未支持 API

渲染器支持常见 SVG 形状、分组、剪裁、遮罩、渐变与符号引用，并会将属性名转换为 SVG React prop。它不会下载远程图标或自动加载整个图标套件；应用可按需从 `@ant-design/icons-svg/lib/asn/<名称>` 导入定义。使用 `className` 需要宿主应用配置 Tsuki NativeWind bridge。
