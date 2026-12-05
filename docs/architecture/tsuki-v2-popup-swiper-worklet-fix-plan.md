# PopupSwiper UI 线程 Worklet 闭包与调用修复计划

## 问题根因

在 Android 真机拖动 `PopupSwiper` 时触发 UI 线程报错：

```text
Uncaught Error: Property 'MAX_SWIPE_OVERDRAG' doesn't exist
Source: packages/tsuki/src/popup/swipe.ts (57:16)
```

全量审计 `packages/tsuki/src/popup/{swipe.ts,usePopupSwipe.ts,popup-swiper.tsx}` 内所有 UI 线程 Worklet 后，确认共有 3 处同类/关联隐患：

1. **[swipe.ts](../../packages/tsuki/src/popup/swipe.ts#L57)**：`resolveSwipeOffset` 的解构默认参数 `maxOverdrag = MAX_SWIPE_OVERDRAG` 引用了模块级导出常量 `export const MAX_SWIPE_OVERDRAG = 24`，Worklets 编译器不会把默认参数中的导出常量安全捕获到 UI 线程。
2. **[popup-swiper.tsx](../../packages/tsuki/src/popup/popup-swiper.tsx#L223)**：`useAnimatedStyle` 内部直接调用了无 `'worklet'` 标注的 `getSwipeExitPreset(exitDirection)` 并读取模块级导出表 `MOTION_PRESETS[...]`，当设置了 `exitDirection` 并以非手势方式退出时会触发 UI 线程同步调用非 Worklet 函数崩溃。
3. **[usePopupSwipe.ts](../../packages/tsuki/src/popup/usePopupSwipe.ts#L86-L106)**：`springBack` 经 `useCallback` 包装后在手势回调与 `scheduleOnUI` 中复用，不如直接内联或使用纯 worklet helper 安全稳定（参考 `packages/tsuki/src/gesture/pan.ts`）。

## 拟定改动

### 1. [swipe.ts](../../packages/tsuki/src/popup/swipe.ts)

- 保留 `export const MAX_SWIPE_OVERDRAG = 24` 供 JS 侧测试与常量引用；
- 在 `resolveSwipeOffset` 参数默认值改用字面量 `maxOverdrag = 24`（彻底消除 worklet 对模块级导出常量的依赖）。

### 2. [popup-swiper.tsx](../../packages/tsuki/src/popup/popup-swiper.tsx)

- 在 `useAnimatedStyle` **外部**（JS 线程）预先计算：
  ```ts
  const exitPreset = exitDirection
    ? MOTION_PRESETS[getSwipeExitPreset(exitDirection)]
    : defaultPreset
  ```
- `useAnimatedStyle` 内仅捕获纯对象 `enterPreset`、`exitPreset` 与解构出的 SharedValues，不再在 UI 线程调用 `getSwipeExitPreset` 或访问 `MOTION_PRESETS`。

### 3. [usePopupSwipe.ts](../../packages/tsuki/src/popup/usePopupSwipe.ts)

- 移除 `useCallback` 对 worklet 的包装，改为在 `onEnd` / `onFinalize` 和受控拒绝恢复的 `scheduleOnUI` 回调内直接调用 `createMotionSpringOnUI` 重置 `dragX`、`dragY` 与 `maskDragProgress`（避免 `useCallback` 包装层干扰 worklet 序列化）。

### 4. [popup-swiper.test.tsx](../../packages/tsuki/src/__tests__/popup-swiper.test.tsx)

- 补充针对 `exitDirection` 非手势退出和 `resolveSwipeOffset` 默认 `maxOverdrag` 边界的回归断言。

## 编排与验证计划

确认后通过 Herdr Core 启动 Codex（`codex-popup-swiper-worklet-fix`，`-c model_reasoning_effort=medium`）完成修改，随后执行：

```bash
pnpm run format:check
pnpm run typecheck
pnpm run lint
pnpm run package:test:v2
pnpm run build
git diff --check
```

并在 Android Playground 重新加载后实测 `Popup` 的 3 个 `PopupSwiper` 示例（拖动、反向阻尼、多方向与 `exitDirection` 退出、滚动协调）。
