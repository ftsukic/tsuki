# BottomBar 底部栏与 BottomBarItem

## 介绍

`BottomBar` 是固定在页面容器底部的操作栏，内置安全区底部内边距、顶部分隔线与可自定义背景，可承载任意自定义操作内容（如选人计数 + 确认按钮）或一组 `BottomBarItem` 导航项。`BottomBarItem` 支持激活态切换、图标/文案颜色、红点与数值角标、禁用状态和完整无障碍语义。

- [组件预览：BottomBar 的基础容器、导航角标、选择操作栏和主题槽位示例。](../../../../packages/tsuki/src/bottom-bar/__fixtures__/overview.tsx)

## 引入

```tsx
import { BottomBar } from '@ftsukic/tsuki'

export function Footer() {
  return (
    <BottomBar>
      <BottomBar.Item icon="⌂" label="首页" active />
      <BottomBar.Item icon="✉" label="消息" badge={120} />
    </BottomBar>
  )
}
```

`BottomBar.Item` 与具名导出的 `BottomBarItem` 是同一组件。

## 代码演示

- [基础吸底容器：在固定高度的相对容器中放置任意操作内容。](../../../../packages/tsuki/src/bottom-bar/__fixtures__/examples/basic.tsx)
- [底部导航与角标：切换激活 Tab，展示红点、数字、`99+` 以及关闭角标。](../../../../packages/tsuki/src/bottom-bar/__fixtures__/examples/navigation.tsx)
- [选择操作栏：已选人数计数配合取消/确认按钮。](../../../../packages/tsuki/src/bottom-bar/__fixtures__/examples/actions.tsx)
- [主题与语义槽位：覆盖 BottomBar token、圆角、颜色和插槽样式。](../../../../packages/tsuki/src/bottom-bar/__fixtures__/examples/custom.tsx)

## API

### BottomBar

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 底部栏内容，由 `renderTextContent` 安全渲染；可传任意自定义操作栏或多组 `BottomBarItem`。 |
| `safeAreaInsetBottom` | `boolean` | `true` | 读取 `SafeAreaInsetsContext.bottom` 并叠加为根节点底部内边距；无 Provider 时为 `0`，不崩溃。 |
| `bordered` | `boolean` | `true` | 顶部渲染 `StyleSheet.hairlineWidth` 的 `colorBorder` 分隔线；设为 `false` 时边框宽度为 `0`。 |
| `backgroundColor` | `ColorValue` | `semantic.colorSurfaceElevated` | 根节点背景色覆盖，深浅色自动跟随主题。 |
| `className` / `classNames` | `string` / `BottomBarClassNames` | — | 根节点与 `root`、`content` 语义插槽的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `BottomBarStyles` | — | 根节点样式与 `root`、`content` 语义插槽样式。 |
| 其他属性 | React Native `ViewProps` | — | 透传到根节点（含 `ref`、`testID` 与无障碍属性）。 |

根节点默认定位为 `position: 'absolute'`、`left/right/bottom: 0`，因此应放在使用 `position: 'relative'` 的页面根容器中，并与滚动内容保持 sibling 关系；页面内容需要自行预留底部空间。内部 `content` 槽位默认 `minHeight: theme.components.BottomBar.height`、`paddingHorizontal: theme.components.BottomBar.paddingHorizontal`、`flexDirection: 'row'` 与 `alignItems: 'center'`。样式优先级为：默认主题样式 < `classNames.<slot>` / `className` < `styles.<slot>` < `style`（仅 root）。

### BottomBarItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | — | 未激活或默认图标。标量文本使用当前状态色渲染，自定义节点按原样渲染。 |
| `activeIcon` | `ReactNode` | `icon` | 激活态使用的图标。 |
| `label` | `ReactNode` | — | 图标下方文案；标量文本自动包裹并应用字号、行高、字体与当前状态色。 |
| `active` | `boolean` | `false` | 激活状态，影响图标/文案颜色与无障碍 `selected`。 |
| `badge` | `number \| string \| boolean` | — | `true` 显示红点；数字 `> 0` 显示数值、超过 `badgeMax` 显示 `${badgeMax}+`；`<= 0` 或非有限数值隐藏；非空字符串原样显示。 |
| `badgeMax` | `number` | `99` | 数值角标上限；无效值回退 `99`。 |
| `activeColor` | `ColorValue` | `semantic.colorPrimary` | 激活态图标/文案颜色覆盖。 |
| `inactiveColor` | `ColorValue` | `semantic.colorMuted` | 未激活态图标/文案颜色覆盖。 |
| `disabled` | `boolean` | `false` | 禁用点击、长按与关闭交互，降低透明度并标记 `accessibilityState.disabled`。 |
| `onPress` / `onLongPress` | `PressableProps` 回调 | — | 点击 / 长按回调；禁用时不触发。 |
| `accessibilityRole` | `AccessibilityRole` | `'tab'` | 默认角色为 `tab`，允许外部覆盖为 `button` 等。 |
| `accessibilityLabel` | `string` | 自动标量 `label` | 无障碍名称；自定义复合 label 建议显式提供。 |
| `className` / `classNames` | `string` / `BottomBarItemClassNames` | — | 根节点与 `root`、`icon`、`label`、`badge` 插槽的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `BottomBarItemStyles` | — | 根节点样式与命名插槽样式；根优先级为默认样式 < `classNames` / `className` < `styles.root` < `style`。 |
| 其他属性 | React Native `PressableProps` | — | 透传到 Pressable 根节点（含 `ref`、`testID`、事件与无障碍属性）；`children`、`style`、`className` 由组件管理。 |

图标与文案居中纵向排列。`accessibilityState` 默认包含 `selected: Boolean(active)` 与 `disabled: Boolean(disabled)`；角标使用 `semantic.colorDanger` 背景与 `colorPrimaryForeground` 文字，定位在图标右上角，红点为 8px，胶囊最小宽 16px、高 16px、水平内边距 4px。

## 主题 Token

`BottomBarThemeTokens` 可通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.BottomBar` 覆盖。Light / Dark 默认值相同：

| Token               | 默认值 | 说明                                  |
| ------------------- | ------ | ------------------------------------- |
| `height`            | `56`   | 内容槽位最小高度与 Item 最小高度      |
| `paddingHorizontal` | `12`   | 内容槽位水平内边距                    |
| `labelFontSize`     | `11`   | 固定的文案字号；可通过此 token 自定义 |
| `labelLineHeight`   | `14`   | 固定的文案行高；可通过此 token 自定义 |
| `iconSize`          | `22`   | 图标区域最小尺寸与标量图标字号        |

BottomBar 尺寸与标签字号不随全局内部 `typography.fontScale` 改变。标签和角标文字的系统字体倍率最多为 `1.2`，以保持栏位紧凑且清晰。

```tsx
import { ConfigProvider, BottomBar } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      BottomBar: { height: 64, paddingHorizontal: 16, labelFontSize: 12, labelLineHeight: 16 },
    },
  }}
>
  <BottomBar bordered={false}>
    <BottomBar.Item icon="⌂" label="首页" active />
  </BottomBar>
</ConfigProvider>
```

## 无障碍与边界

- `BottomBar` 根节点默认为普通容器并透传 `ViewProps`；其子节点可独立获得焦点与点击。
- `BottomBarItem` 默认使用 `accessibilityRole="tab"`，并对外提供 `accessibilityState.selected` / `disabled`；横向导航容器可按需在外部设置 `accessibilityRole="tablist"`。
- `BottomBar` 不提供输入框、按钮组或业务选择状态 API；自定义操作栏通过 `children` 组合，按钮与输入框由调用方提供。
- `BottomBar` 固定在相对定位的最近父容器底部，不自动修改页面滚动内容内边距；需要调用方预留底部空间，例如给滚动内容增加 `paddingBottom`。
