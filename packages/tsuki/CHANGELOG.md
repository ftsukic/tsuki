# @ftsukic/tsuki

## 1.0.0-beta.24

### Patch Changes

- 修复 Input 和 SearchBar 的占位色被默认 NativeWind 类覆盖的问题，并校正 HarmonyOS 单行输入的垂直布局。SearchBar 只读模式统一使用单行文本显示。

## 1.0.0-beta.23

### Minor Changes

- ded8128: Add a configurable clear icon prop and theme token to SearchBar.

## 1.0.0-beta.22

### Patch Changes

- Add Picker layout fallbacks and reduce work in option-row rendering.

## 1.0.0-beta.21

### Patch Changes

- Add native ActionSheet confirmation and allow consumers to override typography in title, action, and cancel slots.

## 1.0.0-beta.20

### Patch Changes

- Use the primary theme color for Harmony text cursors and translucent primary selection backgrounds in Input and SearchBar.

## 1.0.0-beta.19

### Minor Changes

- Add typed declarative field props, controlled input bindings, focus registration, and explicit Cell rendering options to SchemaForm and SchemaRender.

## 1.0.0-beta.18

### Minor Changes

- Add a general-purpose ActionBar with safe-area handling, configurable spacing, theme tokens, and semantic style slots.

## 1.0.0-beta.17

### Patch Changes

- Use a visible fill color for ActionSheet button press feedback.

## 1.0.0-beta.16

### Patch Changes

- Drive Message auto-close from UI-thread timing with a JavaScript timer fallback.

## 1.0.0-beta.15

### Patch Changes

- Ensure stacked Messages unmount when the native exit animation callback does not arrive.

## 1.0.0-beta.14

### Minor Changes

- Add stacked Message service notices with independent lifecycle controls and a configurable maximum count.

## 1.0.0-beta.13

### Minor Changes

- Add the Message component and configurable loading indicator sizes for Button, ActionSheet, and Switch.

## 1.0.0-beta.12

### Patch Changes

- Add an optional `Avatar.renderImage` renderer for custom image libraries.

## 1.0.0-beta.11

### Patch Changes

- Allow Button loading indicator type to be configured by prop or theme.

## 1.0.0-beta.10

### Major Changes

- Remove the deprecated beta.1 compatibility exports: `useToken`, `Flex`, `Pressable`, `SwipeCell`, and `SwipeCellGroup`.

## 1.0.0-beta.9

### Patch Changes

- Replace the native loading indicator in Button with Tsuki's spinner component.

## 1.0.0-beta.8

### Patch Changes

- Add internal typography scaling controls and bound framework chrome text.

## 1.0.0-beta.7

### Patch Changes

- db6d1b9: Keep NativeWind classes on the native Pressable when applying animated press feedback.

  Keep the link Button's default opacity feedback ahead of the provider-wide Button feedback setting.

## 1.0.0-beta.6

### Patch Changes

- 93cea8d: Allow NativeWind className utilities to resolve on Harmony by removing the generated static class map fallback.

  Allow Button press feedback to be configured through the theme.

## 1.0.0-beta.5

### Patch Changes

- b6d583c: Use the IME-aware input by default for single-line Input and SearchBar on iOS, keep HarmonyOS on React Native TextInput, and correct iOS vertical padding alignment.
- Use themed overlay press feedback for Dialog action buttons and let round-button heights be overridden freely.
- Improve active contrast for Segmented and Tabs (card/capsule) in dark mode with dedicated indicator background tokens.

## 1.0.0-beta.4

### Minor Changes

- 完善 v2 组件与主题、浮层深色作用域桥接，扩展 Switch 双态定制及 Field 自动标签宽度和弹窗联动；使 SwipeCell 对齐 Arco SwipeAction，完善 Empty 的 Vant 4 SVG 插画、`imageSize` 和图片源支持，并调整 Toast 的固定宽度、感叹号图标与淡入淡出，同时修复 Notify 在 React 19 StrictMode 下的告警。
- 2403928: Add deprecated beta.1 compatibility exports: `useToken`, `Flex`, `Pressable`, `SwipeCell`, and `SwipeCellGroup`.

## 1.0.0-beta.3

### Patch Changes

- Republish the `1.0.0-beta.2` package content through the trusted publishing workflow so the release carries an npm provenance attestation. The package content is unchanged from `1.0.0-beta.2`, which includes the native single-line Input and SearchBar vertical centering fix when line-height styles are supplied, the React Native 0.86–0.88 peer compatibility ranges, the `Popup` overlay-close default, and the interactive Cell theme-feedback fix.
- Keep the Cell trailing arrow vertically centered in rows without an explicit `center` alignment.

## 1.0.0-beta.2

### Major Changes

- 2b0c63e: Replace the 1.x package entry surface with the Tsuki v2 Button, Input, theme, and style foundation. The previous 1.x implementation remains archived at `packages/tsuki/bak/src`.

### Minor Changes

- 2a40464: Add the themed `ActionSheet` component with Root-bound `useActionSheet` and `createActionSheetService` APIs.
- b32b6ce: Add `shape` (`default`, `round`, `circle`), `variant="link"`, and configurable `pressFeedback` options to `Button`.
- afeea54: Add the v2 Cell and CellGroup primitives for themed rows, grouped dividers, and accessible interactions.
- 0f08bf8: Add the Icon primitive with a curated Ant Design registry, custom SVG definitions, theme colors, and accessible press targets.
- b32b6ce: Add the v2 `Popover` and `Tooltip` components with collision-aware placement, bubble transitions, and `FloatingScrollScope` / `FloatingScrollView` scroll-following helpers.
- 5579988: Add Switch, Checkbox and Radio controls with selection groups, theme tokens, fixtures, and documentation.
- 879b90d: Add the private Motion runtime and configurable Motion policy to Theme.
- 2a40464: Add the v2 `Loading` component with circular and spinner indicators, theme tokens, and Reduced Motion support.
- 1837c81: Add the v2 Dialog component and Root-bound imperative dialog services.
- b32b6ce: Add the v2 `Popup` component with five positions, directional rounding, safe-area and keyboard handling, and `PopupThemeTokens`.
- 5579988: Add `PopupSwiper` (`Popup.Swiper`), a gesture-draggable Popup supporting multi-direction swipe-to-dismiss, velocity and distance thresholds, over-drag resistance, live mask opacity sync, grabber handle, and ScrollView coordination.
- b32b6ce: Add the v2 `Portal` and `PortalHost` primitives backed by the root-scoped overlay runtime.
- 5579988: Add Avatar, Badge, Empty, Navbar, SearchBar, Tabs, and Tag as public Tsuki v2 components with themed styling, accessible behavior, fixtures, and documentation.
- 879b90d: Add lightweight press feedback to Button and connect Cell press feedback to the shared Motion runtime.
- dcfb162: Add the Surface primitive with theme-backed backgrounds, radius, padding, borders, and insets.
- 5579988: Add the Segmented v2 single-selection control with themed styling, accessible options, and motion-aware indicator transitions.
- 4af8b85: Add the Surface-backed Card primitive with optional Header, Body, and Footer sections.
- 04639d9: Add the Divider primitive with density-aware hairlines, theme thickness, and horizontal and vertical layout.
- 2a40464: Add the themed `Toast` component with Root-bound `useToast` and `createToastService` APIs.
- b32b6ce: Add `renderThemeScope` to `TsukiProvider` for unified root, nested scope, and overlay variable bridging, export `@ftsukic/tsuki/theme-variables` (`TSUKI_CSS_VARIABLES`), add `colorSurfaceElevated` and `colorOverlay` semantic tokens, and add `DialogThemeTokens.animationDuration`.
- dea9a38: Add the Space layout primitive with native gaps, wrapping, and NativeWind class overrides.

### Patch Changes

- 6af3881: Improve compatibility across React Native 0.86–0.88, Gesture Handler 2/3, Reanimated 4.2.1+, and Worklets 0.11.4+, and align peer dependency ranges.
- b88fd72: Keep native single-line Input and SearchBar text vertically centered when line-height styles are supplied, and default their cursor and selection colors to the theme's primary color.
- 5579988: Default `Popup` `closeOnPressOverlay` to `true` so tapping the overlay mask closes the panel unless explicitly disabled.
- 879b90d: Keep interactive Cell backgrounds in sync with NativeWind theme changes after press feedback.

## 1.0.0-beta.1

### Major Changes

- 4c201b3: Remove implicit SwipeCell coordination and press-scope reset from TsukiProvider. Pages must use useSwipeCellDismiss bindings for single-open behavior and outside-touch dismissal, and call its close method on scroll or blur. TsukiProvider continues to provide theme, gestures, safe-area support and imperative overlays.

  Remove SwipeCellContext, SwipeCellManager, SwipeCellHandle, useSwipeCellManager and useSwipeCellController exports and their runtime integration without compatibility shims. Local SwipeCell press ownership and Portal/Popover ownership boundaries remain intact.

  Register active rows through onOpenStart at gesture activation or imperative open, instead of waiting for onOpen completion. Ignore pan updates, release and stale start callbacks after a coordinated close so rapid row switches cannot reopen an old row.

### Minor Changes

- 4c201b3: Improve SwipeCell gesture settlement with velocity projection and critically damped momentum, and settle interrupted gestures without leaving rows partially open. Expand contiguous action regions proportionally to drag distance, keeping the outer edge anchored and labels single-line and unscaled. Retain the resting label layout during closing and occlude it with adjacent actions instead of reflowing labels into shrinking regions; hide actions while measuring. Measure the resting widths independently of the animated visible regions. Add an optional contentDragLimit to synchronize limited content travel, fade and overlaid action reveal, with a themed non-interactive content overlay that follows reveal progress. In limited-content mode, one settlement progress drives content, actions and fade. Add a small derived body rebound only at the end of opening; closing has one animation and completion. Preserve the current visual position when interrupted. Preserve imperative timing for the default unrestricted layout.

  When actions are open, tapping or holding the content only dismisses them, without content press feedback or nested library press callbacks. Restore normal interaction on the next touch.

  Add useSwipeCellDismiss for page-local outside-touch dismissal and single-open coordination without a dedicated Provider. Observe the root responder capture without intercepting touches, measure rows in page coordinates, and ignore stale measurements and recycled row callbacks. Add native measurement to built-in SwipeCell refs and a public SwipeCell + FlashList example.

  Give SwipeCell its own pressedBackgroundColor component token, derived from the global alias and independent of Cell component overrides.

## 1.0.0-beta.0

### Major Changes

- c4f758a: 将 SharedImagePreview 与 ImagePreview 整合为 ImagePreview 组件族。来源注册使用 ImagePreview.Provider，缩略图使用 ImagePreview.Source；删除旧组件、Provider、类型和独立入口，不保留别名或兼容层。

  图片分页、缩放、移动、退出拖动统一由 UI 线程交互控制器处理。关闭 FlatList 原生滚动，保留虚拟化页面承载；支持同次手势在图片移动与分页之间双向交接、取消分页保留缩放，以及双击/双指立即接管分页归位。独立会话管理器统一来源测量、画面显隐交接、动画反转和旧回调失效。声明式与命令式使用同一来源范围与查看器。

  保留全屏区域 500ms 长按回调、业务 Popup 触摸隔离、原图加载与失败重试，并同步迁移全部示例和文档。

  ImagePreview.Source 支持 clipRef 登记列表可视区域，来源部分位于列表上下边界时，归位同步插值裁切范围，避免浮动图片在交接时越过列表覆盖周边内容。

  通过 type: video 与 renderMedia 扩展视频页，复用统一分页、变换和来源交接；向播放器提供 active / playing 生命周期状态，图片预加载仅处理视频封面，Example 使用 react-native-video 验证混合相册。

- 4a67ebe: 移除 Tsuki JS Portal 实现与可选后端配置，改为直接依赖 react-native-teleport。应用必须在 TsukiProvider 外挂载 PortalProvider；函数式弹层由 TsukiProvider 内的 React 承载器渲染至 Teleport root。移除 Tsuki 的 Portal、PortalHost 和底层 mount/update/unmount 导出。
- 29675a8: Require React Native 0.86 or newer and update the supported React Native animation, gesture, safe-area, and SVG dependency ranges.

### Minor Changes

- f18cb32: Add opt-in keyboardAvoiding to Popup and Dialog, animating only the necessary panel displacement with keyboard event timing and allowing Dialog body content to shrink and scroll.
- 1b6a546: 新增 Slider 滑块，支持受控与非受控数值、步长、刻度、反向、禁用与只读、无障碍增减、完成事件及主题和语义样式定制。
- 4a67ebe: 全局入口更名为 TsukiProvider，类型更名为 TsukiProviderProps。Provider 和 ProviderProps 保留为弃用别名。

### Patch Changes

- 495415e: 修复 Button 解除禁用或结束加载后可能保留禁用透明度的问题。共享 Pressable 动画在移除透明度覆盖时显式恢复为 1，并保留自定义透明度优先级。
- f18cb32: Keep unformatted uncontrolled Input text native-owned instead of writing each edit back through value. Preserve controlled inputs and formatter behavior.

## 0.1.2

### Patch Changes

- 04c2eb9: 修复 Dialog 圆角按钮文字行高与按钮高度不匹配导致的垂直错位。

## 0.1.1

### Patch Changes

- 15aa979: Add theme.mode light/dark shortcuts to Provider, ConfigProvider, and getDesignToken while preserving explicit algorithm precedence and theme inheritance.

## 0.1.0

### Major Changes

- 统一多个组件的语义样式槽和布局契约，包含 Badge、Button、Cell、Field、Input、Notify、Overlay、Toast 等。旧样式别名和部分旧 props 已移除，请按组件文档迁移。
- 更新 Button、Cell、Field、Input、Theme、Gesture、Pressable、Interaction 和 Icon 等公共 API；删除若干旧导出和兼容入口。请查阅下方各组件文档及迁移说明。
- 重构 Theme 配置：基础值使用 `theme.seed`，`theme.token` 仅用于派生 token 覆盖；移除 `defaultSeed`、`defaultPresetColors` 和 `composeAlgorithms` 等导出。
- 新增 Transition、MotionView、MotionPressable 和 MotionConfig，统一动画 token、Reduced Motion 与过渡中断策略。

### Minor Changes

- 增强 Dropdown、Empty、NoticeBar、Picker、Segmented 等组件的语义样式、无障碍行为、虚拟渲染和交互能力。
- 扩展 Gesture、Pressable 与 Swipe 的生命周期回调和动画策略，保留现有 worklet 与程序化控制语义。

### Patch Changes

- 修复 ActionSheet、Avatar、Button、FloatingBubble、FloatingPanel、ImagePreview、Picker、Popover、Popup、Search、SwipeCell、Switch 等组件的布局、交互、动画和无障碍问题。
- 改进 Icon、Divider、Loading、Progress、Radio、Skeleton、Tabs、Tag、Watermark 等组件的语义、样式和边界处理。

## 0.0.12

### Patch Changes

- b5083ee: Unify component interactions on the public Pressable primitive, add background and overlay pressed styles, and align press feedback and disabled behavior across the affected components, fixtures, tests, and documentation.

## 0.0.11

### Patch Changes

- 633d17c: Add the Vant-style Badge `content`, `max`, `showZero`, `position`, and standalone APIs, update the default visual baseline, and preserve `count`/`overflowCount` compatibility aliases.

## 0.0.10

### Patch Changes

- Align Navbar built-in text rendering and slot layout, prevent overlapping Input action hit areas, and add Dialog title-only examples.

## 0.0.9

### Patch Changes

- Align Dialog layouts and default action press feedback with the Vant interaction contract.

## 0.0.8

### Patch Changes

- 修复 HarmonyOS 下 Input multiline autoSize 未计入 textarea padding，导致多行输入高度增长不足及滚动阈值不准确的问题。
- 对齐 Navbar 的 Vant 风格标题与左右操作布局，补充操作禁用和语义样式能力；同时支持 Segmented 单实例圆角、选中文字颜色和 block 布局。

## 0.0.7

### Patch Changes

- Improve Popover and ImagePreview interactions, unify pressed feedback tokens, and make block Buttons and Button.Groups fill available BottomBar width without business-side flex workarounds.

## 0.0.6

### Patch Changes

- Align Cell and Field title APIs, add explicit divider control, and update the related documentation and examples.

## 0.0.5

### Patch Changes

- Make package content validation robust when the package lifecycle runs in CI.

## 0.0.4

### Patch Changes

- Align ActionSheet action fields and imperative result handling with the current API, update related component fixtures and documentation, and fix package installation so consuming projects no longer run the library's Husky setup.

## 0.0.3

### Patch Changes

- 修复 Search 在不同 action 场景下的高度异常。

## 0.0.2

### Patch Changes

- 2cba51e: Fix component interaction and layout details, including Search input vertical alignment, single-line Input shell focus behavior, Button text alignment, and Icon touch handling.

## 0.0.1

### Major Changes

- 1561d36: Rename the public Button variant from `outlined` to `outline`; the deprecated `plain` prop now maps to `outline`.
- 1561d36: Remove the public `LoadingIcon` and `LoadingIconProps` APIs. Make `Loading` the canonical loading component and add Vant-style `loadingType` and `loadingSize` props to Button.
- 99ba6c4: Reset the theme contract for React Native consumers: line heights are absolute values, motion durations are milliseconds, and the public component surface no longer includes placeholder Helpers, Hooks, or LocaleProvider APIs.

### Minor Changes

- a82702d: Add a Vant-style ActionSheet with controlled and imperative APIs, action states, shared bottom Popup positioning, safe-area support, and theme tokens.
- d65114c: Add the layout-only `BottomBar` component for fixed bottom content, safe-area handling, and arbitrary children.
- 1561d36: Add the connected `Button.Group` and named `ButtonGroup` APIs with inherited sizing and block layout for React Native.
- 3999a8f: Add Vant-style DatePicker, TimePicker, and DateTimePicker components with configurable date/time wheels, Date or string-array values, and imperative popup controls, plus FieldDatePicker, FieldTimePicker, and FieldDateTimePicker adapters that commit values on confirmation.
- 75f450e: Add an independent Portal-based ImagePreview with multi-image paging, zoom gestures, interactive dismiss, and thumbnail transitions.
- e8005c4: Restore Navbar to the Vant title/left/right API with a centered title and NavbarAction side actions.
- 34453b6: 新增 Vant 风格的 Picker、PickerView、PickerToolbar，支持原生滚轮吸附、多列、级联、Popup 和 Field 组合。
- 5b95c96: 新增 Skeleton 骨架屏组件，支持头像、标题、段落宽度、主题 token、语义样式和可关闭的呼吸动画。
- 25aa816: Add a Vant-style Swipe carousel and SwipeItem with loop, autoplay, vertical layout, indicators, and imperative navigation.
- 032e907: Add Vant-style Tabs and align Segmented with ButtonGroup shape, shared Button sizing, unified press feedback, active theme tokens, and animated active states.
