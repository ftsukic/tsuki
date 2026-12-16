# Switch 开关

`Switch` 用于切换一个即时生效的布尔状态，也支持通过 `activeValue` 和 `inactiveValue` 映射为应用自己的值。它基于 Pressable，包含轨道、滑块、异步变更确认和加载状态。

## 引入

```tsx
import { Switch } from '@ftsukic/tsuki'
import { useState } from 'react'

export function Notifications() {
  const [enabled, setEnabled] = useState(false)
  return <Switch value={enabled} onChange={setEnabled} accessibilityLabel="通知" />
}
```

## 代码演示

- [全部示例](../../../../packages/tsuki/src/switch/__fixtures__/overview.tsx)
- [Cell 设置行](../../../../packages/tsuki/src/switch/__fixtures__/examples/basic.tsx)
- [受控状态](../../../../packages/tsuki/src/switch/__fixtures__/examples/controlled.tsx)
- [尺寸](../../../../packages/tsuki/src/switch/__fixtures__/examples/sizes.tsx)
- [禁用和加载](../../../../packages/tsuki/src/switch/__fixtures__/examples/states.tsx)
- [自定义值](../../../../packages/tsuki/src/switch/__fixtures__/examples/custom-values.tsx)
- [异步确认](../../../../packages/tsuki/src/switch/__fixtures__/examples/before-change.tsx)
- [主题覆盖](../../../../packages/tsuki/src/switch/__fixtures__/examples/theme.tsx)

## API

`SwitchProps` 继承 React Native `PressableProps`，但自行定义 `style`、`className`、`disabled` 和 `onPress`。其他 Pressable 属性会传递到根节点。`value` 或 `defaultValue` 中设置的值遵循 React 受控组件约定。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `ActiveValueT \| InactiveValueT` | — | 当前值；提供后为受控模式。与 `activeValue` 使用 `Object.is` 比较。 |
| `defaultValue` | `ActiveValueT \| InactiveValueT` | `inactiveValue` | 非受控模式的初始值。 |
| `activeValue` | `ActiveValueT` | `true` | 开启时使用的值。 |
| `inactiveValue` | `InactiveValueT` | `false` | 关闭时使用的值。 |
| `size` | `'small' \| 'medium' \| 'large' \| number` | `'medium'` | 预设几何为 `32×20`、主题默认 `44×24`、`52×32`。数字表示高度，宽度按主题默认宽高比计算。 |
| `disabled` | `boolean` | `false` | 阻止切换并设置无障碍 disabled 状态。 |
| `loading` | `boolean` | `false` | 阻止切换，轨道中显示 Loading，并设置无障碍 busy 状态。异步流程的 loading 由调用方控制。 |
| `activeColor` / `inactiveColor` | `ColorValue` | 主题色 / Switch token | 开启和关闭时的轨道颜色。显式 `styles.track.backgroundColor` 优先于颜色插值。 |
| `thumbColor` | `ColorValue` | 主题 `Switch.thumbColor` | 开启态滑块颜色；未显式提供 `inactiveThumbColor` 时关闭态滑块也跟随该 prop。 |
| `inactiveThumbColor` | `ColorValue` | 主题 `Switch.inactiveThumbColor` | 关闭态滑块颜色；仅主题覆写 `thumbColor` 且未覆写该 token 时，关闭态滑块跟随 `thumbColor`。 |
| `loadingColor` | `ColorValue` | 开启跟随 `activeColor` / 关闭使用主题 `Switch.loadingColor` | 滑块内 Loading 图标颜色；显式传入时开启和关闭均使用该值。 |
| `beforeChange` | `(nextValue) => boolean \| Promise<boolean>` | — | 返回 `false`、抛出异常或 Promise 拒绝时取消切换；异步确认期间不会自动设置 `loading`。过期请求不会提交。 |
| `onChange` | `(value: ActiveValueT \| InactiveValueT) => void` | — | 同步确认通过后接收目标值。 |
| `onPress` | `PressableProps['onPress']` | — | Pressable 按压回调；即使控件禁用，也会先转发此回调。 |
| `className` | `string` | — | 根 Pressable 的 NativeWind 类名。 |
| `classNames` | `SwitchClassNames` | — | `root`、`track`、`thumb`、`loading` 插槽类名。 |
| `style` | `StyleProp<ViewStyle>` | — | 根 Pressable 原生样式。 |
| `styles` | `SwitchStyles` | — | 根、轨道、滑块和加载槽的原生样式。 |

公开类型还包括 `SwitchSize`、`SwitchProps`、`SwitchClassNames` 和 `SwitchStyles`。ref 指向根 Pressable。

## 主题定制

可用 `TsukiProvider` 或局部 `ConfigProvider` 覆盖 `theme.components.Switch`，对应类型为 `SwitchThemeTokens`。

| Token | 默认值 | 说明 |
| --- | --- | --- |
| `width` / `height` | `44` / `24` | 中等轨道的宽和高。 |
| `thumbInset` | `2` | 滑块与轨道边缘的间距；数字尺寸会按高度缩放。 |
| `inactiveColor` | `#E5E6EB`（light）/ `#3D3D40`（dark） | 关闭轨道颜色。开启轨道默认使用 `semantic.colorPrimary`。 |
| `thumbColor` | `#ffffff`（light）/ `#E5E6EB`（dark） | 开启态滑块颜色；若仅覆写该 token，关闭态滑块也跟随它以保持单色定制。 |
| `inactiveThumbColor` | `#ffffff`（light）/ `#A9AEB8`（dark） | 关闭态滑块颜色；与 `thumbColor` 不同时随进度平滑插值过渡，支持深色凹槽风格。 |
| `loadingColor` | `#4E5969`（light）/ `#232324`（dark） | 关闭态滑块内 Loading 图标颜色；开启态默认使用开启轨道色（`activeColor` / `semantic.colorPrimary`），显式 `loadingColor` prop 可同时覆盖开启和关闭态。 |
| `disabledOpacity` | `0.4` | 禁用态（`disabled`）根节点的不透明度；仅 `loading` 时不叠加透明遮罩，避免滑块内加载图标过淡。 |
| `animationDuration` | `180` | 滑块位置和轨道颜色过渡时长，遵循主题 Motion 与系统减少动态效果设置。 |

## 无障碍

默认角色为 `switch`。组件合并 `accessibilityState.checked`、`disabled` 和 `busy`，保留调用方传入的其他状态。没有可见标签时请提供 `accessibilityLabel`。

## 边界与样式

`style` 作用于根 Pressable；`styles.track`、`styles.thumb`、`styles.loading` 分别作用于内部具名槽，根 `styles.root` 在 `style` 之前应用。类名由对应 `classNames` 槽控制。组件不管理外部异步过程的加载状态，也不提供表单校验或持久化。

## 相关文档

- [Checkbox 与 CheckboxGroup](../checkbox/index.md)
- [Radio 与 RadioGroup](../radio/index.md)
- [Theme v2](../theme/index.md)
