# PopupSwiper 手势关闭回弹跳变与多方向收起修复计划

## 问题现象与根因分析

Android 真机实测 `PopupSwiper` 时出现两处明显交互异常：

1. **向下拖动松手时“先弹回顶部（弹出来），再重新关闭”**
   - 根因在 [usePopupSwipe.ts](../../packages/tsuki/src/popup/usePopupSwipe.ts#L86-L109)：`handleSwipeCommit` 调用 `setCommitCheck(c => c + 1)` 触发 `PopupSwiperContent` 立即重渲染并执行 `useEffect`。
   - 由于 `PopupSwiperContent` 挂载在 `OverlayHost` 内，`OverlayPortal` 的 `visible: false` / `stage: 'exit'` 需在父组件提交后经 `useLayoutEffect → OverlayRegistry → OverlayHost` 才同步进入 `PopupSwiperContent`。
   - 因此该 `useEffect` 在 `visible` / `stage` 更新之前抢先执行，读到旧值 `visible === true && stage === 'enter'`，**误判为“受控父组件拒绝关闭”**，立即向 UI 线程派发 `dragY -> withSpring(0)`（把面板弹回原位！）并把 `activeExitDirCode` 与 `releaseX`/`releaseY` 清零。紧接着 `OverlayHost` 进入 `exit` 阶段，面板又从 `0` 重新播放退出动画。
2. **多方向拖动（`top`/`left`/`right`/`center`）全部变成向下收起**
   - 原因 A：上述误判在进入 `exit` 前清空了 `activeExitDirCode`，导致手势关闭全部回落到非手势的 `exitPreset`。
   - 原因 B：[swiper-directions.tsx](../../packages/tsuki/src/popup/__fixtures__/examples/swiper-directions.tsx#L48) 对全部 5 个方向写死了 `exitDirection="bottom"`，导致无论是被清空后回落还是点击遮罩/关闭按钮，全部强制向下收起。
   - 原因 C：`position="center"` 时面板位于屏幕中央，原 `resolveSwipeExitTarget(direction, panelWidth, panelHeight)` 仅平移自身尺寸，无法保证居中弹层完全移出视口边缘。
3. **重开首帧残留位移风险**
   - [usePopupSwipe.ts](../../packages/tsuki/src/popup/usePopupSwipe.ts#L125-L135) 在 `useEffect` 中重置 `dragX`/`dragY`/`activeExitDirCode`，在重开首帧可能闪现上一次关闭的残留偏移，应改用 `useLayoutEffect`。

## 拟定改动

### 1. [usePopupSwipe.ts](../../packages/tsuki/src/popup/usePopupSwipe.ts)

- **移除 `commitCheck` 状态及抢跑 `useEffect`**，改为引用同步状态 + 延迟检测定时器（受控拒绝关闭恢复机制）：
  - 使用 `visibleRef` / `stageRef` 同步记录最新 `visible` 与 `stage`，使用 `declineTimerRef` 与 `declineGenRef` 管理延迟检测。
  - 在 `useLayoutEffect` 中监听 `[visible, stage]`：
    - 一旦 `!visible || stage === 'exit'`，立刻递增 `declineGenRef` 并 `clearTimeout(declineTimerRef)`，**彻底杜绝正常关闭时触发回弹或清空 `activeExitDirCode`/`releaseOffset`**。
    - 当 `visible` 从 `false` 变为 `true`（首次或再次打开）时，在 `useLayoutEffect` 中同步重置 `dragX`、`dragY`、`maskDragProgress`、`releaseX`、`releaseY`、`activeExitDirCode` 为 `0`，消除重开首帧闪跳。
  - 在 `handleSwipeCommit(direction)` 中：
    - 递增 `declineGenRef`，立即调用 `onSwipeCommit(direction)`；
    - 启动短延迟定时器（如 `48ms`，卸载时清理）：仅当超时后 `visibleRef.current && stageRef.current !== 'exit'`（确认受控父组件拒绝关闭）时，才通过 `scheduleOnUI` 将 `dragX`/`dragY`/`maskDragProgress` 弹簧回弹至 `0` 并清零 `activeExitDirCode`。

### 2. [popup-swiper.tsx](../../packages/tsuki/src/popup/popup-swiper.tsx)

- 在 `useAnimatedStyle` 的手势退出分支（`exitCode !== 0`）中，针对 `position === 'center'` 计算完整移出视口的退出目标距离：
  ```ts
  const exitWidth = position === 'center' ? (windowWidth + width) / 2 : width
  const exitHeight = position === 'center' ? (windowHeight + height) / 2 : height
  const target = resolveSwipeExitTarget(direction, exitWidth, exitHeight)
  ```
  确保居中弹层向任意允许方向（左/右/上/下）滑动时，都能从松手位置丝滑、完整滑出对应屏幕边缘。

### 3. [swiper-directions.tsx](../../packages/tsuki/src/popup/__fixtures__/examples/swiper-directions.tsx)

- 移除对全部 5 个方向写死的 `exitDirection="bottom"`，改为仅在 `position === 'center'` 时传入 `exitDirection="bottom"`，而 `top`/`bottom`/`left`/`right` 保持 `exitDirection={undefined}`（各自沿所在边缘进出、沿对应方向滑动收起）。
- 将 `position === 'center'` 的 `allowSwipeDirections` 设为 `['bottom', 'right', 'left', 'top']`（参照 Arco Design Mobile 多方向示例，四向皆可按手势方向跟手滑出）。

### 4. [popup-swiper.test.tsx](../../packages/tsuki/src/__tests__/popup-swiper.test.tsx)

- 新增/强化回归测试：
  1. **受控接受关闭（`onVisibleChange={setVisible}`）不回弹、不清空手势退出方向**：断言 `withSpring(0)` **不会被调用**，不会出现先弹回再关闭的回归。
  2. **多方向滑动（`top`、`left`、`right`、`center` 四向）**：断言各自向对应方向触发 `onSwipeClose(direction)` 且无反向或强制向下关闭。
  3. **受控拒绝关闭恢复**：使用定时等待/假定时器断言仅当父组件保持 `visible={true}` 时才触发弹簧回弹至 `0`。

## 编排与验证计划

确认后通过 Herdr Core 启动 `codex-popup-swiper-gesture-fix`（`-c model_reasoning_effort=medium`）实施上述 4 个文件改动，随后运行：

```bash
pnpm run format:check
pnpm run fixtures:check
pnpm run typecheck
pnpm run lint
pnpm run package:test:v2
pnpm run build
git diff --check
```

手工复测：Android Playground 刷新后进入 `Popup` →「基础拖动关闭」与「多方向拖动」，验证：

1. 向下拖动超过阈值或轻扫松手，面板从松手位置**直接平滑向下滑出**，不再先弹回顶部；
2. 分别打开 `top`、`left`、`right`、`bottom`，均沿对应边缘方向拖动并沿对应方向平滑收起；
3. 打开 `center`，向任意方向（上/下/左/右）拖动均沿实际拖动方向完整滑出屏幕。
