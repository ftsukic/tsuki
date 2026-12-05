# Tsuki v2 `PopupSwiper` 面板消失（仅剩遮罩）修复计划

> 目标：修复 Android 真机/Expo Playground 在打开或切换 `PopupSwiper`（如 `多方向拖动` 中滑走 `top` 后点击 `Open left`）时，仅渲染半透明遮罩而内容面板消失在屏幕外的问题。

## 1. 根因分析

通过核查 `packages/tsuki/src/popup/popup-swiper.tsx`、`packages/tsuki/src/overlay/transition/overlay-transition.tsx`，以及 Playground 实际运行的依赖源码（`nativewind@5.0.0-rc.1` / `react-native-css@3.1.0-rc.1` 与 `react-native-reanimated@4.7.1`），确认存在 **1 个直接致命根因** 和 **2 个防御性隐患**：

### 根因 1（直接原因）：`PopupSwiperContent` 在同一个 `Animated.View` 上同时传递了 `className` 与 Reanimated `animatedStyle`

- `packages/tsuki/src/popup/popup-swiper.tsx`（L365–383）通过 `createElement(Animated.View, { className: ..., style: [..., animatedStyle] })` 在同一个 `Animated.View` 上混用了 NativeWind `className` 与 Reanimated `useAnimatedStyle` 句柄。
- `apps/playground/metro.config.js` 使用 `nativewind@5.0.0-rc.1`（底层 `withReactNativeCSS(..., { globalClassNamePolyfill: true })`），会拦截**所有**带 `className` prop 的元素，在每次渲染时执行 `useNativeCss -> getStyledProps -> deepMergeConfig -> filterCssVariables(right.style)`。
- `react-native-css/dist/commonjs/native/styles/index.js` 中的 `filterCssVariables` 会用 `Object.keys(value)` 递归把 `style` 数组里的每个对象重建为一个全新的普通 `{}`：
  1. Reanimated 4.7 在 `createAnimatedStyleHandle` 中通过 `Object.defineProperty(handle, 'styleUpdaterContainer', { enumerable: false, ... })` 挂载的**不可枚举属性 `styleUpdaterContainer` 会被彻底剥离**。
  2. 每次 `PopupSwiperContent` 因 `onLayout` / `measureViewInWindow`（`setHostFrame` / `setAvailableSize`）触发重渲染时，`filterCssVariables` 都会返回一个全新的 `animatedStyle` 浅克隆对象。
  3. Reanimated 的 `AnimatedComponent` 检测到 `animatedStyle` 引用变化后重新绑定 `viewDescriptors`，此时 `updaterContainer` 为 `undefined`（`ViewDescriptorsSet.ts` 中 `updater?.(true)` 不会执行），同时把 `initial.value`（入场初始态，例如 `position="left"` 的 `translateX: -windowWidth`）重新应用到原生视图上；而此时 `contentProgress` 已处于终态 `1` 不再变化，**面板因此被永久推到屏幕外，仅剩下 `maskProgress === 1` 的暗色遮罩**。
- 对比验证：仓库内其他所有 Reanimated 节点（`overlay-transition.tsx`、`bubble-transition.tsx`、`scroll-scope.tsx`）均遵循 **Animated 包装层只传 `style`、不传 `className`** 的模式，唯独 `popup-swiper.tsx` 例外。

### 隐患 2：`stage === 'enter'` 时 `animatedStyle` 的 `transform` 数组存在重复轴项

- `popup-swiper.tsx`（L200–209）把 `base.transform` 与 `{ translateX: dragX.get() }`、`{ translateY: dragY.get() }` 直接拼接，导致 `left`/`right` 产生两个 `translateX`，`top`/`bottom` 产生两个 `translateY`。应合并为单份 `{ translateX }`、`{ translateY }` 及可选 `{ scale }`。

### 隐患 3：`OverlayEntryTransition` 在 `localContentClaimed` 接管后仅返回 `transform: []`

- `overlay-transition.tsx`（L65）在 `localContentClaimed.get()` 为 `true` 时返回 `{ opacity: 1, transform: [] }`。由于首帧 `localContentClaimed` 初始为 `false`、`contentStyle` 初始会带上 `translateX`/`translateY`，切换为接管态时显式返回 `{ opacity: 1, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] }`，避免 Android Fabric 下空 transform 数组残留首帧位移。

## 2. 变更范围与实施方案

### 2.1 `packages/tsuki/src/popup/popup-swiper.tsx`

1. **拆分动画层与样式容器层（根因修复）**：
   - 新增外层 `<Animated.View>`，**不传 `className`**，仅承载布局包装样式（`getAnimatedWrapperStyle(position)`）与 `animatedStyle`（并设置 `collapsable={false}`）。
   - `getAnimatedWrapperStyle(position)`：
     - `top` / `bottom`：`{ alignItems: 'center', flexShrink: 1, maxHeight: '100%', width: '100%' }`
     - `left` / `right`：`{ flexShrink: 1, height: '100%', maxHeight: '100%', maxWidth: '100%' }`
     - `center`：`{ flexShrink: 1, maxHeight: '100%', maxWidth: '100%' }`
   - 内层保留 `NativeView`，承载 `className`（`semanticClassName(classNames, 'container', ...)`）、`onLayout={handleContainerLayout}`、`style={[popupLayoutStyles.container, getPopupContainerStyle(position, layoutWidth, layoutHeight), styles?.container, style]}` 与 `testID={containerTestID}`，与 `PopupContent`（`popup-content.tsx`）保持完全一致。
   - `dragArea === 'panel'` 时，`<GestureDetector gesture={swipe.panGesture}>` 包裹外层 `<Animated.View>`；`dragArea === 'handle'` 时保持不变。
2. **合并 `stage === 'enter'` 的 `transform` 数组（隐患 2 修复）**：
   - 在 `useAnimatedStyle` worklet 中累加 `base.transform` 与 `dragX.get()` / `dragY.get()`，输出去重后的单组 `[{ translateX }, { translateY }]`（若存在 `scale` 则附带 `{ scale }`）。

### 2.2 `packages/tsuki/src/overlay/transition/overlay-transition.tsx`

- 当 `localContentClaimed.get()` 为 `true` 时，返回 `{ opacity: 1, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] }`，确保首帧接管后外层通道三轴变换明确归零。

### 2.3 `packages/tsuki/src/__tests__/popup-swiper.test.tsx`

- 新增聚焦回归测试：
  1. 验证 `PopupSwiper` 承载 `animatedStyle` 的外层 `Animated.View` **不包含 `className` prop**，而内层 `*-container` 保留 `className`、`styles?.container`、`style` 与 `onLayout`（覆盖 `bottom` / `top` / `left` / `right` / `center`）。
  2. 验证 `stage === 'enter'` 时 `useAnimatedStyle` 输出的 `transform` 不包含重复的 `translateX` / `translateY` 键。
  3. 保持所有既有手势关闭、回弹、受控拒绝、滚动协调、handle 布局、Overlay 遮罩与 Back 回归用例全绿。

## 3. 边界与约束

- 不改动任何 Public API、导出或主题 Token。
- 严格遵循 `.agents/rules/motion-animation.md`、`.agents/rules/theme-style.md`、`.agents/rules/architecture.md` 与 `.agents/rules/testing.md`。
- 不改动无关 dirty worktree 文件。

## 4. 验证计划

变更完成后执行：

1. `pnpm.cmd run format:check`
2. `pnpm.cmd run typecheck`
3. `pnpm.cmd run lint`
4. `pnpm.cmd run package:test:v2`
5. `pnpm.cmd run build`
6. `git diff --check`

> 注：以上静态与单测验证通过后，仍需在 Android 真机 / Expo Playground 中实测 `多方向拖动`（依次验证 `bottom`、`top`、`left`、`right`、`center` 连续打开、拖动、快速切换与回弹）以确认真机表现。
