# Popup 弹出层

## 介绍

`Popup` 将自定义内容显示在当前 Tsuki 根节点的 Overlay Host 中，支持居中、顶部、底部、左侧和右侧五种位置。组件提供遮罩、Android Back、滚动内容、关闭按钮、键盘避让、安全区域间距和进入/退出动画。

## 引入

```tsx
import { useState } from 'react'
import { Button, Popup, Text } from '@ftsukic/tsuki'
```

## 代码演示

```tsx
function ProfilePanel() {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Button onPress={() => setVisible(true)}>打开面板</Button>
      <Popup visible={visible} onVisibleChange={setVisible} position="bottom" round>
        <Text>自定义面板内容</Text>
        <Button onPress={() => setVisible(false)}>关闭</Button>
      </Popup>
    </>
  )
}
```

## 可见性与关闭

传入 `visible` 时由调用方控制状态，Popup 通过 `onVisibleChange` 报告关闭请求；未传入时组件使用 `defaultVisible`（默认 `false`）管理状态。默认遮罩会阻止背景触摸，点击遮罩会调用 `onPressOverlay`，并因 `closeOnPressOverlay` 默认值为 `true` 而请求关闭。将 `overlay` 设为 `false` 会移除遮罩及其触摸拦截层。

`closeOnBack` 默认为 `true`，Android Back 会请求关闭最上层可见浮层。退出动画结束前，Popup 继续消费 Back。进入和退出过渡完成后分别调用 `afterOpen`、`afterClose`；退出过程中重新打开会反转当前过渡。

## 位置与尺寸

| `position` | 布局 | `round` 圆角方向 | 进入动画 |
| --- | --- | --- | --- |
| `center`（默认） | 按内容自然尺寸居中，最大不超过 Host 宽高的 90% | 四角 | 缩放并淡入 |
| `top` | 占可用宽度并贴齐顶部 | 底部两角 | 从上方进入 |
| `bottom` | 占可用宽度并贴齐底部 | 顶部两角 | 从下方进入 |
| `left` | 占可用高度并贴齐左侧 | 右侧两角 | 从左侧进入 |
| `right` | 占可用高度并贴齐右侧 | 左侧两角 | 从右侧进入 |

面板按实际 Host 尺寸约束。默认 `scrollable` 为 `false`，适用于 `FlatList`、`FlashList` 或 `flex: 1` 抽屉布局；长篇静态内容或表单可设为 `true`，由内部纵向 ScrollView 承载。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `visible` | `boolean` | — | 传入后启用受控可见状态。 |
| `defaultVisible` | `boolean` | `false` | 非受控模式的初始可见状态，仅初始化时读取。 |
| `onVisibleChange` | `(visible: boolean) => void` | — | 通知可见状态变化或关闭请求。 |
| `afterOpen`, `afterClose` | `() => void` | — | 进入或退出动画完成时调用。 |
| `position` | `PopupPosition` | `'center'` | 可选 `center`、`top`、`bottom`、`left`、`right`。 |
| `round` | `boolean` | `false` | 为面板应用对应方向的 Popup 圆角 token。 |
| `overlay` | `boolean` | `true` | 是否渲染遮罩及触摸拦截层。 |
| `closeOnPressOverlay` | `boolean` | `true` | 点击已渲染的遮罩后是否请求关闭。 |
| `onPressOverlay` | `() => void` | — | 遮罩被按下时调用；随后才发出关闭请求。 |
| `closeOnBack` | `boolean` | `true` | Android Back 是否请求关闭。 |
| `modal` | `boolean` | `true` | 是否启用模态无障碍隔离；与 `overlay` 相互独立。 |
| `scrollable` | `boolean` | `false` | 是否在面板内容外包裹纵向 ScrollView。 |
| `closeable` | `boolean` | `false` | 是否在面板右上角显示关闭按钮。 |
| `closeIcon` | `ReactNode` | 内置关闭图标 | `closeable` 启用时使用的自定义图标内容。 |
| `keyboardAvoiding` | `boolean` | `false` | 是否将可用面板区域移到软键盘上方。 |
| `safeAreaInsetTop` | `boolean` | `false` | 为 `top`、`left`、`right` 位置添加顶部安全区域间距。 |
| `safeAreaInsetBottom` | `boolean` | `false` | 仅为 `bottom` 位置添加底部安全区域间距。 |
| `safeAreaPlacement` | `'content' \| 'wrapper'` | `'content'` | 选择底部间距位于面板内容内或外层 wrapper；`wrapper` 适合悬浮卡片。 |
| `initialFocusRef`, `returnFocusRef` | `RefObject<ComponentRef<typeof View> \| null>` | — | 打开和关闭时可选的无障碍焦点目标。 |
| `className`, `style` | `string`, `StyleProp<ViewStyle>` | — | 设置可见面板，即 `container` 槽位。 |
| `classNames` | `PopupClassNames` | — | `root`、`mask`、`wrapper`、`container` 的 NativeWind 类。 |
| `styles` | `PopupStyles` | — | `root`、`mask`、`wrapper`、`container` 的原生样式。 |
| `testID` | `string` | — | Popup 根节点、包装层、面板、遮罩、关闭按钮和安全区域间距的测试标识前缀。 |
| `children` | `ReactNode` | — | 面板内容。 |

`PopupProps` 是组合浮层 API，不继承完整 `ViewProps`，也不把 ref 指向多个内部 View 中的某一个。请使用 `testID`、`classNames` 和 `styles` 定位内部槽位。

## PopupSwiper 手势拖动

`PopupSwiper` 是支持手势拖动关闭的 Popup，静态别名 `Popup.Swiper` 与其为同一组件（`Popup.Swiper === PopupSwiper`）。它在 Popup 基础上使用 UI 线程上的 RNGH 与 Reanimated 手势驱动面板拖动、遮罩透明度同步、未达到关闭条件时的弹簧回位，并协调可滚动内容。手势应用的根节点必须由 `GestureHandlerRootView` 包裹；`TsukiProvider` 不会代为提供它。

```tsx
import { useState } from 'react'
import { Button, PopupSwiper, Text } from '@ftsukic/tsuki'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

function SwipeSheet() {
  const [visible, setVisible] = useState(false)

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Button onPress={() => setVisible(true)}>打开手势面板</Button>
      <PopupSwiper
        position="bottom"
        round
        showHandle
        visible={visible}
        onVisibleChange={setVisible}
        onSwipeClose={(direction) => console.log('Closed by swipe:', direction)}
      >
        <Text>向下拖动面板以关闭</Text>
      </PopupSwiper>
    </GestureHandlerRootView>
  )
}
```

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `allowSwipeDirections` | `PopupSwipeDirection \| PopupSwipeDirection[]` | 根据 `position` 推导 | 允许关闭的拖动方向；未传入时按面板位置选择对应方向，`center` 默认允许全部方向。 |
| `exitDirection` | `PopupSwipeDirection` | — | 非手势关闭时退出动画使用的方向。 |
| `distanceToClose` | `number` | `0.3` | 关闭距离阈值；`(0, 1]` 表示面板尺寸的比例，`> 1` 表示 React Native 布局点。 |
| `speedToClose` | `number` | `600` | 释放速度阈值，单位为布局点/秒；达到阈值可触发关闭。 |
| `resistance` | `number` | `0.75` | 超出允许拖动范围后的位移比例；越小阻尼越强，`1` 表示不额外阻尼。 |
| `swipeEnabled` | `boolean` | `true` | 是否启用拖动手势关闭。 |
| `dragArea` | `'panel' \| 'handle'` | `'panel'` | `panel` 在面板内容区域拖动；`handle` 只允许从顶部把手拖动。 |
| `showHandle` | `boolean` | `false` | 是否显示拖动把手。 |
| `onSwipeClose` | `(direction: PopupSwipeDirection) => void` | — | 手势提交关闭时报告实际关闭方向。 |
| `classNames.handle` | `string` | — | 把手的 NativeWind 类名。 |
| `styles.handle` | `StyleProp<ViewStyle>` | — | 把手的原生样式。 |
| `PopupProps` | — | — | 其余属性继承 `PopupProps`，包括可见性、位置、遮罩、`scrollable`、关闭按钮、安全区域和面板样式。 |

当 `distanceToClose` 位于 `(0, 1]` 时，它按对应面板轴向尺寸计算；大于 `1` 时按布局点计算。释放距离达到该阈值，或释放速度达到 `speedToClose`，会提交关闭。拖动超出可用边界时按 `resistance` 阻尼；受控模式下，如果调用方没有将 `visible` 更新为 `false`，面板会弹簧回到原位。拖动期间遮罩透明度随面板位移同步变化。

启用 `scrollable` 后，PopupSwiper 会协调内部纵向滚动与面板手势：`dragArea="panel"` 可在列表滚动到顶部后继续向下拖动关闭；`dragArea="handle"` 则只从把手启动面板拖动，列表本身正常滚动。若使用 `handle`，需显示把手或保留其拖动区域。

## 安全区域与键盘

`safeAreaInsetTop` 只对 `top`、`left`、`right` 生效；`safeAreaInsetBottom` 只对 `bottom` 生效，不应用于 `left` 或 `right`。底部间距默认位于面板内部，因此面板背景会延伸到该区域；`safeAreaPlacement="wrapper"` 会把它移到面板外。键盘可见时会抑制底部安全区域间距。

`keyboardAvoiding` 默认关闭。iOS 使用 React Native `KeyboardAvoidingView`；Android 会测量根容器的窗口位置与键盘边界，若系统已缩小窗口则不会重复偏移。启用 `scrollable` 后，内部 ScrollView 使用 `keyboardShouldPersistTaps="handled"`。

## 样式与主题

`className` 和 `style` 设置可见面板，优先于 `classNames.container` 与 `styles.container`。语义槽位为：

- `root`：全屏内容布局根节点。
- `mask`：遮罩。
- `wrapper`：位置与尺寸约束层。
- `container`：可见面板。

| Token               | 默认值                         | 说明                                   |
| ------------------- | ------------------------------ | -------------------------------------- |
| `backgroundColor`   | 浅色 `#ffffff`；深色 `#1f2937` | 面板背景。                             |
| `overlayColor`      | `rgba(0, 0, 0, 0.45)`          | 遮罩颜色。                             |
| `borderRadius`      | `16`                           | 面板圆角；单位为 React Native 布局点。 |
| `animationDuration` | `240ms`                        | 进入和退出动画时长。                   |

通过 `ConfigProvider` 的 `components.Popup` 覆盖 token。NativeWind v4/v5 提供 `bg-tsuki-popup-background`、`bg-tsuki-popup-overlay`、`rounded-tsuki-popup`、方向圆角类和 `duration-tsuki-popup`。动画变换和透明度运行在独立过渡层。

## 无障碍

`modal={true}` 将 Popup 注册为无障碍模态层，使底层页面和较低层浮层不可访问；设为 `false` 时保留非模态语义。遮罩从无障碍导航中隐藏，请为面板内部操作提供明确标签和语义。

## 边界与未支持 API

Popup 不提供命令式服务、隐藏内容缓存或复合组件 API。受控模式下，调用方必须响应 `onVisibleChange` 更新 `visible`。自定义内容的表单语义由调用方负责。

## 示例

- [Fixture 总览](../../../../packages/tsuki/src/popup/__fixtures__/overview.tsx)
- [基础面板](../../../../packages/tsuki/src/popup/__fixtures__/examples/basic.tsx)
- [五种位置](../../../../packages/tsuki/src/popup/__fixtures__/examples/positions.tsx)
- [受控可见性](../../../../packages/tsuki/src/popup/__fixtures__/examples/controlled.tsx)
- [遮罩关闭](../../../../packages/tsuki/src/popup/__fixtures__/examples/overlay.tsx)
- [圆角面板](../../../../packages/tsuki/src/popup/__fixtures__/examples/round.tsx)
- [安全区域](../../../../packages/tsuki/src/popup/__fixtures__/examples/safe-area.tsx)
- [键盘表单](../../../../packages/tsuki/src/popup/__fixtures__/examples/keyboard.tsx)
- [可滚动内容](../../../../packages/tsuki/src/popup/__fixtures__/examples/scroll-content.tsx)
- [主题覆盖](../../../../packages/tsuki/src/popup/__fixtures__/examples/theme.tsx)
- [嵌套 Dialog 与 Portal](../../../../packages/tsuki/src/popup/__fixtures__/examples/nested-overlay.tsx)
- [手势拖动关闭](../../../../packages/tsuki/src/popup/__fixtures__/examples/swiper-basic.tsx)
- [多方向拖动](../../../../packages/tsuki/src/popup/__fixtures__/examples/swiper-directions.tsx)
- [滚动与拖动协调](../../../../packages/tsuki/src/popup/__fixtures__/examples/swiper-scroll.tsx)
