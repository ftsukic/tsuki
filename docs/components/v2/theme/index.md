# Theme v2

Tsuki v2 Theme 提供 scheme、semantic color、component layout token 和全局字体配置。组件和 Theme API 从 `@ftsukic/tsuki` 根入口导入。应用管理 System / Light / Dark 选择，并把已解析的 `light` 或 `dark` scheme 传给 `TsukiProvider`。

```tsx
import { Button, TsukiProvider } from '@ftsukic/tsuki'

export default function App() {
  return (
    <TsukiProvider scheme="light">
      <Button>Continue</Button>
    </TsukiProvider>
  )
}
```

`ThemeScheme` 是 `'light' | 'dark'`。`TsukiProviderProps` 还接受可选的 `theme` 与 `renderThemeScope`；`TsukiProvider` 不负责读取系统外观，也不接受 `scheme="system"`。以下写法在 app 边界将系统外观解析为 Theme scheme：

```tsx
import { TsukiProvider } from '@ftsukic/tsuki'
import { useColorScheme } from 'react-native'
import type { PropsWithChildren } from 'react'

function ThemeRoot({ children }: PropsWithChildren) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  return <TsukiProvider scheme={scheme}>{children}</TsukiProvider>
}
```

## `ConfigProvider`

`ConfigProvider` 接受部分 `ThemeConfig`，并作用于其子树。Semantic Token 和每个 Component Token 都可以独立覆盖：

```tsx
import { Button, ConfigProvider } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    semantic: {
      colorPrimary: '#7c3aed',
    },
    components: {
      Button: {
        borderRadius: 12,
        height: 48,
      },
    },
  }}
>
  <Button>Continue</Button>
</ConfigProvider>
```

## 平台字体与字号缩放

`ThemeConfig.typography` 接受单值或按平台配置的 `fontScale` 与 `fontFamily`，并接受可选的 `allowFontScaling`。平台键包括 `ios`、`android`、`web`、`harmony` 和 `default`；未配置当前平台时回退到 `default`，再回退到父级主题。默认 `fontScale` 为 `1`，未配置 `fontFamily` 时沿用系统字体；`allowFontScaling` 默认为 `undefined`，保留 React Native 原生行为。

```tsx
<TsukiProvider
  theme={{
    typography: {
      fontScale: { ios: 1.1, android: 1, web: 1, harmony: 1, default: 1 },
      fontFamily: { ios: 'My iOS Font', android: 'My Android Font', default: 'My App Font' },
      allowFontScaling: false,
    },
  }}
>
  <App />
</TsukiProvider>
```

全局 `fontScale` 按倍率缩放内容字号和随字号变化的行高，结果四舍五入到一位小数。显式提供的 `theme.components.<Component>` 字号或行高 token 保留原值。为保持界面 chrome 稳定，Avatar 字母、Badge、Navbar 和 BottomBar 的默认文字尺寸、头像尺寸、图标尺寸与 bar 高度不随该倍率变化；Avatar 字母仍可用 `components.Avatar.fontScale` 单独调整。chrome 文案也限制系统字体倍率为 `1.2`。

React Native 的系统字体倍率由 Text 和 TextInput 的 `allowFontScaling` 控制；组件级原生 prop 优先于主题设置。若应用完全使用 Tsuki 的内部字号倍率，请在 Provider 设置 `allowFontScaling: false`，避免再叠加系统倍率；若省略此设置，Text 和输入框继续遵循 React Native 默认行为。嵌套 `ConfigProvider` 可单独覆盖设置，未设置时继承父级。

`Text`、`renderTextContent`、`Input` 和 `SearchBar` 使用解析后的 `fontFamily`；显式原生文字样式优先。宿主可用 `singleLineTextInput` 注入单行输入组件：

```tsx
<ConfigProvider
  theme={{
    singleLineTextInput: {
      Component: NativeSingleLineTextInput,
      mode: 'native-single-line',
    },
  }}
>
  <Input placeholder="单行输入" />
</ConfigProvider>
```

`native-single-line` 模式不叠加 RN TextInput 的 iOS 字号补偿，组件会传入内联布局、颜色、字体、字号、高度和占位符颜色。`mode: 'rn-text-input'`（默认）保留 RN 单行对齐策略；多行 `Input` 始终使用标准 RN `TextInput`。

真实类型允许的顶层字段如下：

```ts
interface ThemeConfig {
  typography?: ThemeTypographyConfig
  singleLineTextInput?: SingleLineTextInputAdapter
  semantic?: Partial<SemanticTokens>
  motion?: MotionConfig
  components?: {
    Button?: Partial<ButtonThemeTokens>
    Card?: Partial<CardThemeTokens>
    Cell?: Partial<CellThemeTokens>
    Checkbox?: Partial<CheckboxThemeTokens>
    Divider?: Partial<DividerThemeTokens>
    Dialog?: Partial<DialogThemeTokens>
    ActionSheet?: Partial<ActionSheetThemeTokens>
    Loading?: Partial<LoadingThemeTokens>
    Popup?: Partial<PopupThemeTokens>
    Radio?: Partial<RadioThemeTokens>
    Switch?: Partial<SwitchThemeTokens>
    Toast?: Partial<ToastThemeTokens>
    Input?: Partial<InputThemeTokens>
    Surface?: Partial<SurfaceThemeTokens>
    Text?: Partial<TextThemeTokens>
    SearchBar?: Partial<SearchBarThemeTokens>
    Segmented?: Partial<SegmentedThemeTokens>
    Picker?: Partial<PickerThemeTokens>
    Tag?: Partial<TagThemeTokens>
    Tabs?: Partial<TabsThemeTokens>
    Dropdown?: Partial<DropdownThemeTokens>
    Empty?: Partial<EmptyThemeTokens>
    Badge?: Partial<BadgeThemeTokens>
    Tooltip?: Partial<TooltipThemeTokens>
    Calendar?: Partial<CalendarThemeTokens>
  }
  inherit?: boolean
}

type PlatformValue<T> = T | Partial<Record<'ios' | 'android' | 'web' | 'harmony' | 'default', T>>

interface ThemeTypographyConfig {
  fontScale?: PlatformValue<number>
  fontFamily?: PlatformValue<string>
  allowFontScaling?: boolean
}

interface SingleLineTextInputAdapter {
  Component: React.ComponentType<TextInputProps>
  mode?: 'native-single-line' | 'rn-text-input'
}

interface MotionConfig {
  enabled?: boolean
  reducedMotion?: 'system' | 'always' | 'never'
  durationScale?: number
}
```

`ConfigProvider` 只有 `theme` 和 `children`，不接收 `scheme`。Scheme 由最近的 `TsukiProvider` 决定并贯穿嵌套 scopes。

## Motion policy

Motion policy 是运行时配置，不会转换成 NativeWind CSS 变量。默认值为：

```ts
{
  enabled: true,
  reducedMotion: 'system',
  durationScale: 1,
}
```

`enabled: false`、`reducedMotion: 'always'`、系统减少动态效果正在启用时的 `'system'` 模式，或 `durationScale: 0` 会直接完成目标并照常通知完成；正数倍率缩放通用 Timing / Spring，Decay 保留速度参数。无效或负数倍率会沿用父级值（根 Theme 使用默认倍率）。嵌套 `ConfigProvider` 会按字段继承；`inherit: false` 重置为当前 scheme 的默认 Motion policy，再应用本层的 `motion` 覆盖。

Button、交互 Cell、Switch 轨道和 Checkbox / Radio 选中标记都会读取最近 Theme scope 的 Motion policy；Dialog、ActionSheet、Popup、Toast、Popover、Tooltip 背后的私有 Overlay / Floating 过渡和 Loading 指示器也使用同一策略。Motion 关闭、Reduced Motion 生效或 `durationScale: 0` 时直接完成状态切换，并照常触发完成回调。Motion、Pressable、Gesture、Overlay 运行时保持内部私有，不从 package root 导出。

`serializeTheme()` 只输出 Semantic 和 Component Token，不包含 Motion policy。

## Theme inheritance and updates

默认情况下，子 `ConfigProvider` 会分别合并父级的 `semantic` 和各组 `components` token。子级只需声明希望覆盖的值；未声明的值继续继承。

```tsx
<TsukiProvider scheme="light" theme={{ semantic: { colorPrimary: '#2563eb' } }}>
  <ConfigProvider theme={{ components: { Card: { borderRadius: 16 } } }}>
    <Card>
      <Text>Parent color and local Card radius</Text>
      <ConfigProvider theme={{ semantic: { colorPrimary: '#7c3aed' } }}>
        <Card>
          <Text>Child primary color, inherited Card radius</Text>
        </Card>
      </ConfigProvider>
    </Card>
  </ConfigProvider>
</TsukiProvider>
```

任意层级都可继续嵌套。每层只影响自己和后代，子级覆盖不会回写父级。`inherit: false` 让当前层从当前 scheme 的默认值开始，再应用本层 token：

```tsx
<ConfigProvider
  theme={{
    inherit: false,
    semantic: { colorPrimary: '#db2777' },
  }}
>
  <Button>Default theme with a local primary color</Button>
</ConfigProvider>
```

此例保留父级的 `light` 或 `dark` scheme，但重置其所有 semantic 和 component 覆盖。要恢复完整默认值，使用 `theme={{ inherit: false }}`。

Theme 可在运行时更新。每次变化都传入新的 `theme` 对象和需要更新的嵌套对象，React 会让 provider 重新合并并发布新值：

```tsx
setTheme((current) => ({
  ...current,
  semantic: { ...current.semantic, colorPrimary: '#7c3aed' },
}))
```

`useTsukiTheme()` 返回当前 resolved theme；组件通过该 context 读取颜色和 Component Token。根级 `scheme` 改变时，`inherit: false` scope 使用的新默认值也会随之更新。

## Semantic Tokens

当前有 12 个 Semantic Token。色值由 `packages/tsuki/src/theme/defaults.ts` 定义：

| Token                    | Light                 | Dark                  |
| ------------------------ | --------------------- | --------------------- |
| `colorPrimary`           | `#055FFD`             | `#4D8DFF`             |
| `colorPrimaryForeground` | `#ffffff`             | `#111827`             |
| `colorSuccess`           | `#15803d`             | `#4ade80`             |
| `colorWarning`           | `#b45309`             | `#fbbf24`             |
| `colorDanger`            | `#dc2626`             | `#f87171`             |
| `colorForeground`        | `#111827`             | `#f9fafb`             |
| `colorMuted`             | `#6b7280`             | `#9ca3af`             |
| `colorBackground`        | `#ffffff`             | `#111827`             |
| `colorSurface`           | `#f9fafb`             | `#1f2937`             |
| `colorSurfaceElevated`   | `#ffffff`             | `#1f2937`             |
| `colorBorder`            | `#e5e7eb`             | `#374151`             |
| `colorOverlay`           | `rgba(0, 0, 0, 0.45)` | `rgba(0, 0, 0, 0.45)` |

## Component Tokens

Component Token 按组件归组。数值单位为 React Native layout points；`disabledOpacity` 为无单位小数，`animationDuration` 和 `duration` 单位为毫秒（`ms`）。标为 `StyleSheet.hairlineWidth` 的默认值由运行平台提供。

| Component | Token | Default |
| --- | --- | --- |
| Button | `borderRadius: 8`, `height: 44`, `disabledOpacity: 0.4`, `contentFontSizeSmall: 14`, `contentFontSize: 14`, `contentFontSizeLarge: 14` | — |
| Checkbox | `size: 20`, `borderRadius: 6`, `gap: 8`, `groupGap: 12`, `disabledOpacity: 0.4`, `animationDuration: 160` | — |
| Input | `borderRadius: 8`, `height: 44`, `disabledOpacity: 0.4`, `fontSize: 16`, `countFontSize: 12` | — |
| Divider | `thickness` | `StyleSheet.hairlineWidth` |
| Surface | `borderRadius: 12`, `padding: 16`, `borderWidth` | `StyleSheet.hairlineWidth` |
| Card | `borderRadius: 12`, `padding: 16`, `headerPadding: 16`, `bodyPadding: 16`, `footerPadding: 16`, `gap: 0` | — |
| Cell | `paddingHorizontal: 16`, `paddingVertical: 10`, `largePaddingVertical: 14`, `minHeight: 44`, `largeMinHeight: 56` | — |
| Cell | `fontSize: 14`, `largeFontSize: 16`, `descriptionFontSize: 12`, `lineHeight: 22`, `descriptionLineHeight: 18`, `iconSize: 16` | — |
| Cell | `gap: 8`, `verticalGap: 6`, `titleExtraGap: 4`, `valueExtraGap: 4`, `dividerWidth` | `StyleSheet.hairlineWidth` |
| Cell | `groupTitlePaddingHorizontal: 16`, `groupTitlePaddingVertical: 10`, `groupInsetMarginHorizontal: 16`, `groupRadius: 12`, `disabledOpacity: 0.4` | — |
| Dialog | `width: 320`, `borderRadius: 12`, `titleFontSize: 16`, `messageFontSize: 14`, `contentPadding: 20`, `buttonHeight: 48`, `animationDuration: 200`, pill button and footer tokens | `backgroundColor`: `#ffffff` / `#2e2e30`; `overlayColor`: `rgba(0, 0, 0, 0.45)` |
| ActionSheet | `borderRadius: 16`, `itemMinHeight: 52`, `cancelGap: 8`, `animationDuration: 240`, `titleFontSize: 16`, `descriptionFontSize: 14`, `actionFontSize: 16`, `contentFontSize: 16` | `backgroundColor`: `#ffffff` / `#2e2e30` |
| Loading | `size: 24`, `textSize: 13`, `gap: 8`, `duration: 800` | — |
| Popup | `borderRadius: 16`, `animationDuration: 240` | `backgroundColor`: `#ffffff` / `#1f2937`; `overlayColor`: `rgba(0, 0, 0, 0.45)` |
| Radio | `size: 20`, `dotSize: 10`, `borderRadius: 6`, `gap: 8`, `groupGap: 12`, `disabledOpacity: 0.4`, `animationDuration: 160` | — |
| Switch | `width: 44`, `height: 24`, `thumbInset: 2`, `disabledOpacity: 0.4`, `animationDuration: 180` | `inactiveColor`: `#d1d5db` / `#4b5563`; `thumbColor`: `#ffffff` |
| Toast | `borderRadius: 12`, `animationDuration: 180`, `duration: 2000`, `fontSize: 14` | `backgroundColor`: `#111827`; `textColor`: `#f9fafb` |
| Avatar | `fontScale: 1` | 字号倍率默认跟随全局 `fontScale`。 |
| Text | `bodyFontSize: 16`, `bodySmFontSize: 14`, `labelFontSize: 14`, `captionFontSize: 12`, `titleFontSize: 20`, `headingFontSize: 24` | — |
| SearchBar | `fontSize: 16`, `cancelFontSize: 14` | — |
| Segmented | `smallFontSize: 12`, `fontSize: 14`, `largeFontSize: 14` | — |
| Picker | `itemFontSize: 14`, `toolbarFontSize: 14` | — |
| Tag | `fontSizeSmall: 11`, `fontSize: 12`, `fontSizeLarge: 14` | 行高随字号动态计算。 |
| Tabs | `fontSize: 14`, `badgeFontSize: 10` | — |
| Dropdown | `labelFontSize: 14`, `descriptionFontSize: 12`, `emptyFontSize: 14` | — |
| Empty | `titleFontSize: 18`, `descriptionFontSize: 14` | — |
| Badge | `fontSize: 10` | — |
| Tooltip | `fontSize: 12` | — |
| Calendar | `headingFontSize: 16`, `weekdayFontSize: 12`, `dayFontSize: 14`, `navigationFontSize: 22` | — |

字号 token 也可通过 NativeWind 类访问，例如 `text-tsuki-text-body-font-size`、`text-tsuki-searchbar-font-size` 和 `text-tsuki-calendar-day-font-size`。`serializeTheme()` 将尺寸值写为 `px`、时长写为 `ms`，`disabledOpacity` 与 `fontScale` 保持无单位数值。

## NativeWind 集成

包为 NativeWind v4 和 v5 分别导出样式资源。Tsuki Core 不会安装或配置 NativeWind 运行时。应用负责导入 CSS 入口、选择 Metro/Tailwind 配置，并注入解析后的 Theme 变量。

### NativeWind v4

v4 preset 从 `@ftsukic/tsuki/nativewind-v4-preset` 导入。在仓库当前的 Tailwind 3/PostCSS 配置中，直接导入已安装包中的静态 Theme CSS：

```js
// tailwind.config.js
module.exports = {
  presets: [require('nativewind/preset'), require('@ftsukic/tsuki/nativewind-v4-preset')],
  content: ['./App.{js,jsx,ts,tsx}', './node_modules/@ftsukic/tsuki/dist/**/*.{js,cjs}'],
}
```

```css
/* global.css */
@import './node_modules/@ftsukic/tsuki/dist/theme/theme.css';

@tailwind base;
@tailwind components;
@tailwind utilities;
```

当前 Consumer 配置中的 Tailwind 3 postcss-import 不会解析此包的 CSS export map，因此使用上面的安装路径。Metro 需通过 withNativeWind 加载样式表。

### NativeWind v5

v5 样式表入口为 `@ftsukic/tsuki/nativewind-v5.css`；`@ftsukic/tsuki/theme.css` 提供静态 light/dark 回退声明。请在 Tailwind 的 base 和 utility 资源之后导入：

```css
/* global.css */
@import 'tailwindcss/theme.css' layer(theme);
@import 'tailwindcss/preflight.css' layer(base);
@import 'tailwindcss/utilities.css';
@import 'nativewind/theme';
@import '@ftsukic/tsuki/theme.css';
@import '@ftsukic/tsuki/nativewind-v5.css';

@source './node_modules/@ftsukic/tsuki/dist';
```

PostCSS 使用 `@tailwindcss/postcss`，Metro 使用 `withNativewind`。在 `metro.config.js` 中从 `@ftsukic/tsuki/theme-variables` 导入 `TSUKI_CSS_VARIABLES`，可将 `serializeTheme()` 输出的动态 `--tsuki-*` 变量排除在静态内联之外。当前配置见[完整 v5 Metro 示例](../../../../apps/playground-nw5/metro.config.js)。

## `serializeTheme()` 与 `renderThemeScope`

公开 helper `serializeTheme(theme)` 会将全部 Semantic Token 和 Component Token 序列化为 CSS 变量，例如 `colorPrimary` 会生成 `--tsuki-color-primary`，`Button.borderRadius` 会生成 `--tsuki-button-border-radius`。`disabledOpacity` 和 `fontScale` 保持无单位数值；`animationDuration`（Dialog、ActionSheet、Popup、Toast、Checkbox、Radio、Switch）以及 `duration`（Loading、Toast）使用 `ms`；其他数值 token 使用 `px`。Motion policy 不会被序列化。

将 `renderThemeScope` 传给 `TsukiProvider`，可在根树（`kind: 'root'`）、嵌套 `ConfigProvider` scope（`kind: 'scope'`）和 `OverlayHost` Portal（`kind: 'overlay'`）注入变量：

```tsx
import { TsukiProvider, type ThemeScopeRenderer } from '@ftsukic/tsuki'
import { vars } from 'nativewind'
import { StyleSheet, View } from 'react-native'

// NativeWind v4
const renderThemeScope: ThemeScopeRenderer = ({ variables, kind, children }) => (
  <View
    pointerEvents={kind === 'overlay' ? 'box-none' : undefined}
    style={[
      kind === 'root' ? { flex: 1 } : kind === 'overlay' ? StyleSheet.absoluteFill : undefined,
      vars(variables),
    ]}
  >
    {children}
  </View>
)
```

```tsx
import { TsukiProvider, type ThemeScopeRenderer } from '@ftsukic/tsuki'
import { VariableContextProvider } from 'nativewind'

// NativeWind v5：按运行时要求处理 disabledOpacity 等数字变量字符串，参考 apps/playground-nw5/App.tsx。
const renderThemeScope: ThemeScopeRenderer = ({ variables, children }) => (
  <VariableContextProvider value={variables}>{children}</VariableContextProvider>
)
```

`TsukiProvider` 会自动将 `renderThemeScope` 传递到嵌套 `ConfigProvider` 子树和 `OverlayHost` 条目，因此通常不需要为每个嵌套 scope 手动挂载变量桥接。自定义样式运行时仍可直接调用 `serializeTheme(useTsukiTheme())`。Playground 和两个 [Consumer 应用](../../../../apps/) 提供完整示例。

## 相关文档

- [Tsuki v2 组件](../../index.md)
- [安装与 NativeWind 接入](../../../../packages/tsuki/README.md)
- [Package、Consumer、Playground 与发布架构](../../../architecture/tsuki-v2-project-framework.md)
