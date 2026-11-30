# Tsuki v2：React Native 0.86 / 0.88 双版本兼容性审计报告

> 审计范围：`@ftsukic/tsuki`（`packages/tsuki`）、仓库内 Playground（`apps/playground*`）以及目标宿主项目 `altron`（`d:/dev/code/altron`，包含 `antron-harmony` 与 `altron-expo` 两个实际宿主）。  
> 当前状态：已完成 Batch 1–6 代码、依赖治理、双宿主 TypeScript 静态验证与仓库全量门禁验证；最终设备/真机运行验证待外部宿主执行。

---

## 一、依赖版本基线与双宿主核对

| 依赖 | Tsuki 调整前 `peerDependencies` | Tsuki `devDependencies` / Playground | Harmony 宿主实际版本（`altron/apps/harmony`） | Expo 58 宿主实际版本（`altron/apps/mobile`） | 计划初始调查基线差异说明 |
| --- | --- | --- | --- | --- | --- |
| `react` | `>=19.2.3` | `19.2.3` | `19.2.3`（`@types/react: 19.3.0`） | `19.3.0`（`@types/react: ~19.3.0`） | 无冲突，当前 peer 范围已覆盖两者 |
| `react-native` | `>=0.86.0` | `0.86.3` | `0.86.3`（RNOH `0.86.1`） | `0.88.1` | 无冲突，当前 peer 范围已覆盖两者 |
| `react-native-reanimated` | `>=4.7.1 <5.0.0` | `4.7.1` | **`4.2.1`**（RNOH 适配包 `@react-native-ohos/react-native-reanimated@4.0.2`） | `4.7.1` | **重大发现**：Harmony 实际为 `4.2.1`（非初始基线 `4.6.0`），当前 peer `>=4.7.1` 直接阻塞 Harmony |
| `react-native-worklets` | `>=0.13.0` | `0.13.1` | **`0.11.4`**（RNOH `@react-native-ohos/react-native-worklets@1.1.0-beta.1`） | `0.13.0` | **重大发现**：Harmony 实际为 `0.11.4`（非初始基线 `0.12.2`），当前 peer `>=0.13.0` 直接阻塞 Harmony |
| `react-native-gesture-handler` | `>=2.32.0 <3.0.0` | `2.33.1` | `2.32.0`（RNOH 适配包 `@react-native-ohos/react-native-gesture-handler@2.30.2`） | **`~3.3.0`** | 当前 peer `<3.0.0` 直接阻塞 Expo 58 的 `3.3.0`；且 3.3.0 有类型破坏性变更 |
| `react-native-safe-area-context` | `>=5.7.0 <6.0.0` | `5.11.1` | **`5.6.2`** | `~5.11.1` | **重大发现**：Harmony 实际为 `5.6.2`，当前 peer `>=5.7.0` 阻塞 Harmony |
| `react-native-svg` | `>=15.16.0` | `15.16.1` | `15.16.0`（RNOH 适配包 `@react-native-ohos/react-native-svg@15.13.0`） | `15.16.0` | 无冲突，当前 peer 范围已覆盖两者 |
| `react-native-screens` | 未声明 | Playground `~4.26.2` | `4.26.2` | `4.30.1` | Tsuki 源码中 **0 处直接导入** |
| `nativewind` / `react-native-css` | 未声明（可选样式协作） | NW4 `4.2.7` / NW5 `5.0.0-rc.1` + `react-native-css@3.1.0-rc.1` | 未直接依赖 | NW4 `4.2.7` + `react-native-css-interop@0.2.7` | Tsuki 源码中 **0 处 JS/TS 导入**，仅通过 `className` 与 `./theme.css`、`./nativewind-v4-preset`、`./nativewind-v5.css` 协作 |
| 自定义原生模块 / Codegen (`tsuki-native`) | 无 | 无 | 无 | 无 | 仓库无 `packages/tsuki-native`，无 `codegenNativeComponent`、`TurboModule`、ShadowNode 或平台原生代码 |

### RNOH 0.86 适配包与上游源码基线核对（来自 `altron/apps/harmony/node_modules`）

| RNOH 适配包 | 适配包版本 | `harmony.alias` | 上游 peer / 依赖基线 |
| --- | --- | --- | --- |
| `@react-native-oh/react-native-harmony` | `0.86.1` | — | React Native `0.86.3` |
| `@react-native-ohos/react-native-reanimated` | `4.0.2` | `react-native-reanimated` | `react-native-reanimated@4.2.1`（官方 `compatibility.json` 标注 4.2.x 对应 worklets 0.7.x/0.8.x，Harmony 宿主经 Expo 57 组合运行于 `worklets@0.11.4`） |
| `@react-native-ohos/react-native-gesture-handler` | `2.30.2` | `react-native-gesture-handler` | 声明 peer `2.30.0`，宿主通过 pnpm override 映射至 `2.32.0` |
| `@react-native-ohos/react-native-svg` | `15.13.0` | `react-native-svg` | 声明 peer `15.15.0`，宿主通过 pnpm override 映射至 `15.16.0` |

### 官方兼容矩阵摘录（来自已安装包 `compatibility.json` 与 `package.json`）

- `react-native-reanimated@4.7.1`：
  - `peerDependencies`: `react-native: "0.86 - 0.88"`, `react-native-worklets: "0.13.x"`
  - `compatibility.json`：`4.7.x` → RN `0.86/0.87/0.88` + Worklets `0.13.x`；`4.6.x` → RN `0.83–0.87` + Worklets `0.12.x`；`4.5.x` → RN `0.83–0.86` + Worklets `0.10.x/0.11.x`；`4.2.x` → RN `0.80–0.84` + Worklets `0.7.x/0.8.x`。
- `react-native-worklets@0.11.4`：
  - `peerDependencies`: `react-native: "0.83 - 0.86"`
- `react-native-worklets@0.13.0`：
  - `peerDependencies`: `react-native: "0.86 - 0.88"`
- `react-native-gesture-handler@3.3.0`：
  - `peerDependencies`: `react: "*"`, `react-native: "*"`；同时导出 legacy `Gesture` API（标记 `@deprecated`）与 v3 Hook API（`export * from './v3'`）。
- `react-native-safe-area-context@5.6.2` 与 `5.11.1`：
  - `peerDependencies`: `react: "*"`, `react-native: "*"`；`SafeAreaInsetsContext: React.Context<EdgeInsets | null>` 导出签名完全一致。

---

## 二、Tsuki 实际使用的第三方与原生 API 清单

### 1. Public API 边界（`packages/tsuki/src/index.ts`）

- 导出组件：`Button`、`Card`、`Cell` / `CellGroup`、`Divider`、`Dialog` / `DialogServiceBridge` / `createDialogService` / `useDialog`、`FloatingScrollScope` / `FloatingScrollView`、`Icon`、`Input`、`Popover`、`Popup`、`Portal` / `PortalHost`、`Space`、`Surface`、`Text` / `TextClassContext`、`Tooltip`、`ConfigProvider` / `TsukiProvider` / `useTsukiTheme` / `serializeTheme`、`cn`。
- **内部运行时不进入 Public Export**：`src/motion/`、`src/pressable/`、`src/gesture/`、`src/overlay/` 均属于内部能力模块。

### 2. `react-native-reanimated` 实际调用（全部位于内部 Runtime）

| 文件 | 导入与使用的 API | 4.2.1 是否存在 | 4.7.1 是否存在 |
| --- | --- | --- | --- |
| `packages/tsuki/src/motion/animation.ts` | `GentleSpringConfig`、`GentleSpringConfigWithDuration`、`ReduceMotion`、`withDecay`、`withDelay`、`withSpring`、`withTiming`、`AnimationCallback`、`WithDecayConfig`、`WithSpringConfig`、`WithTimingConfig` | 是 | 是 |
| `packages/tsuki/src/motion/easing.ts` | `Easing.bezier` | 是 | 是 |
| `packages/tsuki/src/motion/useMotionValue.ts` | `cancelAnimation`、`useSharedValue`（`.get()` / `.set()`）、`SharedValue` | 是 | 是 |
| `packages/tsuki/src/motion/types.ts` | `WithDecayConfig`、`WithSpringConfig`、`WithTimingConfig` | 是 | 是 |
| `packages/tsuki/src/pressable/pressable.tsx` | `createAnimatedComponent`、`useAnimatedStyle`、`SharedValue` | 是 | 是 |
| `packages/tsuki/src/pressable/usePressFeedback.ts` | `useSharedValue`、`SharedValue` | 是 | 是 |
| `packages/tsuki/src/gesture/pan.ts` | `cancelAnimation`、`useSharedValue` | 是 | 是 |
| `packages/tsuki/src/gesture/swipe.ts` | `useSharedValue` | 是 | 是 |
| `packages/tsuki/src/gesture/types.ts` | `SharedValue` | 是 | 是 |
| `packages/tsuki/src/floating/bubble-transition.tsx` | `Animated.View`、`useAnimatedStyle`、`useSharedValue` | 是 | 是 |
| `packages/tsuki/src/floating/scroll-scope.tsx` | `Animated.ScrollView`、`useAnimatedScrollHandler`、`useSharedValue`、`SharedValue` | 是 | 是 |
| `packages/tsuki/src/overlay/transition/overlay-transition.tsx` | `Animated.View`、`useAnimatedStyle`、`useSharedValue` | 是 | 是 |
| `packages/tsuki/src/overlay/transition/use-overlay-transition.ts` | `useAnimatedReaction`、`useSharedValue` | 是 | 是 |

### 3. `react-native-worklets` 实际调用

| 文件 | 导入与使用的 API | 0.11.4 是否存在 | 0.13.0 是否存在 |
| --- | --- | --- | --- |
| `packages/tsuki/src/motion/useMotionValue.ts` | `scheduleOnRN` | 是 | 是 |
| `packages/tsuki/src/gesture/pan.ts` | `scheduleOnRN` | 是 | 是 |
| `packages/tsuki/src/floating/scroll-scope.tsx` | `scheduleOnRN` | 是 | 是 |
| `packages/tsuki/src/overlay/transition/use-overlay-transition.ts` | `scheduleOnRN` | 是 | 是 |

> 注：Tsuki 源码中**未调用**已弃用的 `runOnJS`，全部使用 `react-native-worklets` 导出的 `scheduleOnRN`。

### 4. `react-native-gesture-handler` 实际调用

| 文件 | 导入与使用的 API | 2.32.0 | 3.3.0 |
| --- | --- | --- | --- |
| `packages/tsuki/src/gesture/pan.ts` | `Gesture.Pan()`（`.minDistance` / `.activeOffsetX` / `.activeOffsetY` / `.failOffsetX` / `.failOffsetY` / `.withTestId` / `.simultaneousWithExternalGesture` / `.requireExternalGestureToFail` / `.onStart` / `.onUpdate` / `.onEnd` / `.onFinalize`）、`type PanGesture` | 运行时与类型均正常 | **类型不兼容**：`PanGesture` 在 3.3.0 已指向 v3 Hook 手势类型，`Gesture.Pan()` 返回 `LegacyPanGesture`（运行时仍兼容 `GestureDetector`） |
| `packages/tsuki/src/gesture/types.ts` | `type GestureType`、`type PanGesture` | 正常 | **类型不兼容**：`PanGesture` 语义变化；`GestureType` 仍保留（标记 `@deprecated`） |

### 5. `react-native-safe-area-context` 与 `react-native-svg` 实际调用

- `react-native-safe-area-context`：仅在 `packages/tsuki/src/popup/popup.tsx` 导入 `SafeAreaInsetsContext`（`useContext(SafeAreaInsetsContext)`）。`5.6.2` 与 `5.11.1` API 完全一致。
- `react-native-svg`：仅在 `packages/tsuki/src/icon/svg-renderer.tsx` 与 `packages/tsuki/src/icon/types.ts` 导入标准 SVG 图元与 `SvgProps`。两套宿主均为 `15.16.0`。

### 6. `react-native` 实际调用

- 基础组件：`View`、`Text`、`Pressable`、`TextInput`、`ScrollView`（类型）
- 样式与布局：`StyleSheet`、`useWindowDimensions`、`I18nManager`、`view.measureInWindow`（`src/floating/measure.ts`）
- 平台与系统：`Platform`、`BackHandler.addEventListener('hardwareBackPress', ...)`（`src/overlay/back-adapter.ts`）、`AccessibilityInfo.addEventListener('reduceMotionChanged', ...)` / `AccessibilityInfo.isReduceMotionEnabled()`（`src/motion/useReducedMotion.ts`）
- **未调用**：`InteractionManager`、`Modal`、`NativeMethods` 私有方法、`BackHandler.removeEventListener`（已使用 `subscription.remove()`）。

---

## 三、已知不兼容项与根因分析

### 1. `[Worklets] Cannot copy value of type PanGesture`（高优先级，Batch 2 修复）

- **直接根因（Interaction Lab 消费者写法）**：
  - `apps/playground/components/interaction-lab/gesture/pan-lab.tsx`（L66-68）
  - `apps/playground/components/interaction-lab/gesture/swipe-lab.tsx`（L58-60）
  - `apps/playground/components/interaction-lab/gesture/resistance-lab.tsx`（L61-63）
  - `apps/playground/components/interaction-lab/gesture/snap-lab.tsx`（L47-49）
  - `apps/playground/components/interaction-lab/gesture/nested-scroll-lab.tsx`（L66-68）
  - 上述 5 处均在 `useAnimatedStyle` worklet 中访问 `pan.translateX.value` / `swipe.translateX.value`。Babel Worklets 插件会捕获整个 `pan` / `swipe` 返回对象，该对象包含 `gesture: PanGesture` 实例以及 JS 回调函数，导致 Worklets 序列化闭包时抛出 `[Worklets] Cannot copy value of type PanGesture`。
- **内部 Runtime 潜在闭包捕获风险（Tsuki 自身）**：
  - `packages/tsuki/src/gesture/pan.ts`（L84-283）：手势 worklet 回调内直接访问 `translateX.value` 与 `translateY.value`，会捕获 `useMotionValue()` 返回的整个 `MotionValueController` 对象（内含 `animateTo`/`decay`/`cancel` JS 闭包）。应先解构出纯 `SharedValue`（`translateXValue`、`translateYValue`）再在 worklet 中引用。
  - `packages/tsuki/src/overlay/transition/overlay-transition.tsx`（L53-69）：`useAnimatedStyle` 内通过 `progress.maskProgress` / `progress.contentProgress` 访问包装对象，解构为独立 `SharedValue` 可避免不必要的对象拷贝。

### 2. Gesture Handler 2.x / 3.x `PanGesture` 类型破坏性变更（高优先级，Batch 3 修复）

- **位置**：
  - `packages/tsuki/src/gesture/types.ts`（L1、L58）
  - `packages/tsuki/src/gesture/pan.ts`（L4、L362）
- **根因**：RNGH 3.3.0 将 `export type PanGesture` 改为 v3 Hook 的 `PanGesture`，而 `Gesture.Pan()` 返回的 legacy 类型改名为 `LegacyPanGesture`。继续写 `import type { PanGesture }` + `gesture as PanGesture` 在 RNGH 3.3.0 下会产生 TypeScript 类型错误。
- **方案**：在 `packages/tsuki/src/gesture/types.ts` 中通过 `ReturnType<typeof Gesture.Pan>` 定义内部 `PanGestureInstance`（同时兼容 RNGH 2.x 与 3.x，无需引入 `any` 或双套实现）。

### 3. `packages/tsuki/package.json` `peerDependencies` 阻塞双宿主（Batch 5 修复）

- `react-native-reanimated`: `>=4.7.1 <5.0.0` → 需评估放宽至 `>=4.2.1 <5.0.0`（覆盖 Harmony `4.2.1`、基线 `4.6.0` 与 Expo 58 `4.7.1`）
- `react-native-worklets`: `>=0.13.0` → 需评估放宽至 `>=0.11.4`（覆盖 Harmony `0.11.4`、基线 `0.12.2` 与 Expo 58 `0.13.0`）
- `react-native-gesture-handler`: `>=2.32.0 <3.0.0` → 需评估放宽至 `>=2.32.0 <4.0.0`（覆盖 Harmony `2.32.0` 与 Expo 58 `3.3.0`）
- `react-native-safe-area-context`: `>=5.7.0 <6.0.0` → 需评估放宽至 `>=5.6.0 <6.0.0`（覆盖 Harmony `5.6.2` 与 Expo 58 `5.11.1`）

### 4. 是否需要新增内部 Adapter

- **Motion / Reanimated / Worklets**：**不需要新增版本分叉 Adapter**。Tsuki 使用的全部 Reanimated API 与 `scheduleOnRN` 在 `4.2.1 + 0.11.4` 与 `4.7.1 + 0.13.0` 上签名与导出一致；只需消除 worklet 闭包对非 `SharedValue` 包装对象的捕获。
- **Gesture Handler**：**不需要新增运行时双分支 Adapter**。RNGH 3.3.0 的 `GestureDetector` 仍兼容 `Gesture.Pan()`（`LegacyGestureDetectorProps`），只需修正 `src/gesture/types.ts` 与 `src/gesture/pan.ts` 的类型推导，不改变 `usePanGesture` / `useSwipeGesture` 接口。
- **React Native 0.86 / 0.88**：待 Batch 4 使用 `altron-expo`（RN 0.88.1 + React 19.3.0）真实类型检查确认是否存在类型差异后再决定是否需要局部适配。

---

## 四、Batch 2–5 实施结果与验证证据

| Batch | 修改文件 | 解决的问题 | 已完成的自动化/静态验证 |
| --- | --- | --- | --- |
| Batch 2 | `packages/tsuki/src/gesture/pan.ts`、`packages/tsuki/src/overlay/transition/overlay-transition.tsx`、`apps/playground/components/interaction-lab/gesture/{pan-lab,swipe-lab,resistance-lab,snap-lab,nested-scroll-lab}.tsx` | 解构纯 `SharedValue` 后再进入 worklet 闭包，避免捕获 `MotionValueController`、过渡包装对象以及含 `PanGesture` 的 `usePanGesture`/`useSwipeGesture` 返回对象（根除 `[Worklets] Cannot copy value of type PanGesture`） | `package:typecheck`、`package:tests:typecheck`、`playground:typecheck`、Jest v2 `motion`/`gesture`/`overlay`/`pressable`（9/9 suites, 111/111 tests） |
| Batch 3 | `packages/tsuki/src/gesture/types.ts`、`packages/tsuki/src/gesture/pan.ts`、`packages/tsuki/src/__tests__/gesture.test.tsx` | 引入内部 `PanGestureInstance = ReturnType<typeof Gesture.Pan>` 替代 `import type { PanGesture }`，消除 RNGH 3.3.0 中 `PanGesture` 重定义导致的类型冲突，同时兼容 RNGH 2.x 与 3.x | `package:typecheck`、`package:tests:typecheck`、Jest v2 `gesture.test.tsx`（8/8 tests）以及双宿主 `tsc --noEmit` |
| Batch 4 | `packages/tsuki/src/overlay/transition/transition-style.ts`、`packages/tsuki/src/floating/scroll-scope.tsx` | 修复 RN 0.88.1 + Reanimated 4.7.1 下暴露的 3 类真实类型差异：`createTransitionStyle` 改用窄类型 `OverlayTransitionAnimatedStyle`（排除 `AnimatableNumericValue`）；`FloatingScrollView` 使用 `ScrollEvent` 并归一化 `zoomScale ?? 1` 转发至 `NativeScrollEvent`，并收口 `Animated.ScrollView` props 类型边界（不改 Public API、不使用 `any`） | 针对 `altron/apps/mobile`（RN `0.88.1` + React `19.3.0` + Reanimated `4.7.1` + Worklets `0.13.0` + RNGH `3.3.0` + SafeArea `5.11.1`）与 `altron/apps/harmony`（RN `0.86.3` + React `19.2.3` + Reanimated `4.2.1` + Worklets `0.11.4` + RNGH `2.32.0` + SafeArea `5.6.2`）执行 `tsc --noEmit` 均 0 错误通过 |
| Batch 5 | `packages/tsuki/package.json`、`packages/tsuki/README.md`、本文档 | 收敛并对齐双宿主 `peerDependencies` 及其文档声明：`react: ">=19.2.3 <20.0.0"`、`react-native: ">=0.86.0 <0.89.0"`、`react-native-gesture-handler: ">=2.32.0 <4.0.0"`、`react-native-reanimated: ">=4.2.1 <5.0.0"`、`react-native-safe-area-context: ">=5.6.0 <6.0.0"`、`react-native-svg: ">=15.16.0 <16.0.0"`、`react-native-worklets: ">=0.11.4 <1.0.0"`。Reanimated 与 Worklets 仍需按宿主官方兼容矩阵配套安装 | 已纳入 Batch 6 全量门禁验证 |
| Batch 6 | 全工作区验证 | 执行仓库全量静态、单测、打包与双消费者 tarball 门禁验证 | `format:check`、`theme:check`（5 files）、`fixtures:check`（69 fixtures）、`typecheck`（全工作区 7 项）、`lint`、`build`（134 files + 6 theme assets）、`release:check-package`（1066 files, 0 forbidden）、`consumers:config`、`consumers:tarball`（NW4 & NW5 iOS/Android bundle）、`package:test`（84/84 suites, 1340 tests）、`package:test:v2`（25/25 suites, 242 tests）、`playground:test`（10/10 suites, 35 tests）、`scripts/validate-release.test.cjs` 均通过；`scripts/playgrounds.test.cjs` 4/5 通过，1 项端口冲突用例因本机 `18761` 端口被运行中的本地服务占用（`EADDRINUSE`）失败，与本次变更无关 |

---

## 五、尚未验证的项目（外部宿主真机/模拟器运行）

> 静态类型检查、单测与包构建**不能**替代真机原生运行验证。以下项目需在 `altron` 两个宿主中执行真机/模拟器验收后方可标记最终原生兼容完成：

1. **Harmony 宿主（`altron/apps/harmony`，RN `0.86.3` / RNOH `0.86.1` / Reanimated `4.2.1` / Worklets `0.11.4` / RNGH `2.32.0` / SafeArea `5.6.2`）**：
   - 组件渲染、Theme 切换、Motion 动画、Gesture 拖拽/回弹/嵌套滚动、Popup / Dialog / Overlay、Safe Area，确认运行日志无 `[Worklets] Cannot copy value of type PanGesture`。
2. **Expo SDK 58 宿主（`altron/apps/mobile`，RN `0.88.1` / React `19.3.0` / Reanimated `4.7.1` / Worklets `0.13.0` / RNGH `3.3.0` / NativeWind `4.2.7`）**：
   - Android 与 iOS 原生构建与运行、Motion 动画、Gesture 交互、Theme 与 NativeWind、Overlay。
