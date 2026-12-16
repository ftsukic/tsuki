# Toast 消息提示

## 介绍

`Toast` 在当前 Tsuki Root 中显示短暂提示。它支持普通文字、加载中、成功和失败状态，可放在屏幕顶部、中间或底部，并可选用遮罩、自动关闭或命令式控制。

## 引入

`Toast` 使用 `visible` 和 `onVisibleChange` 时为受控组件：

```tsx
import { Toast } from '@ftsukic/tsuki'

export function SaveNotice({
  visible,
  setVisible,
}: {
  visible: boolean
  setVisible: (visible: boolean) => void
}) {
  return <Toast visible={visible} onVisibleChange={setVisible} type="success" message="已保存" />
}
```

## 代码演示

组件 Fixture 覆盖消息类型、位置、遮罩交互、命令式更新和主题覆盖。文末列出总览与每个可运行示例。

## API

`ToastProps` 继承 React Native `ViewProps`，但通过 `message` 接收内容，并单独定义样式属性。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `visible` | `boolean` | — | 受控显示状态。传入后，关闭请求通过 `onVisibleChange` 报告，组件不会自行更新该值。 |
| `defaultVisible` | `boolean` | `false` | 非受控模式的初始显示状态。 |
| `onVisibleChange` | `(visible: boolean) => void` | — | 报告自动关闭、启用的遮罩或内容点击，以及 Android 返回键引起的显示状态请求。 |
| `afterOpen`、`afterClose` | `() => void` | — | 进入或退出过渡完成后的回调。 |
| `type` | `ToastType` | `'text'` | `'text'`、`'loading'`、`'success'` 或 `'fail'`。 |
| `position` | `ToastPosition` | `'middle'` | 将提示放在 `'top'`、`'middle'` 或 `'bottom'`。 |
| `message` | `ReactNode` | — | 提示内容。字符串和数字使用 Tsuki `Text`；自定义节点按原样显示。 |
| `icon` | `ReactNode` | 按状态显示图标 | 替换默认状态图标或加载指示器；普通文字类型默认不显示图标。 |
| `loadingType` | `LoadingType` | `'circular'` | 选择加载状态使用的圆弧或旋转指示器。 |
| `duration` | `number` | 主题值 `2000` ms；加载类型为 `0` | 自动关闭时长，单位为毫秒。非正数或非有限值会停用自动关闭。 |
| `overlay` | `boolean` | `false` | 显示半透明遮罩。 |
| `forbidClick` | `boolean` | `false` | 显示透明遮罩并拦截下方触摸；未单独设置时也会让 Android 返回键关闭提示。 |
| `closeOnPressOverlay` | `boolean` | `false` | 点击遮罩时请求关闭。只有 `overlay` 或 `forbidClick` 至少一个为 `true`、从而实际创建遮罩时，此属性才会生效。 |
| `closeOnPress` | `boolean` | `false` | 允许点击提示内容关闭。 |
| `closeOnBack` | `boolean` | 默认跟随 `forbidClick` | 控制 Android 返回键是否关闭；设为 `false` 时返回事件传递给下一个浮层或应用。 |
| `className`、`classNames` | — | — | NativeWind 容器类名与 `root`、`mask`、`container`、`icon`、`message` 插槽类名。 |
| `style`、`styles` | — | — | 容器原生样式与对应语义插槽样式。 |

除 `children`、`style` 和 `className` 外的 React Native `ViewProps` 会传给 Toast 容器。`className` 和 `style` 作用于提示容器；`styles` 的插槽为 `root`、`mask`、`container`、`icon` 和 `message`，`classNames` 使用相同的键。

## 命令式 API

`useToast()` 返回绑定到最近 Tsuki Root 的控制器：

```tsx
import { Button, useToast } from '@ftsukic/tsuki'

function SaveButton() {
  const toast = useToast()
  return (
    <Button
      onPress={() => {
        const handle = toast.loading({ message: '正在保存…' })
        handle.update({ type: 'success', message: '保存完成', duration: 1800 })
      }}
    >
      保存
    </Button>
  )
}
```

`show`、`loading`、`success` 和 `fail` 会返回带有 `update(partialOptions)` 与 `close()` 的 `ToastHandle`；`clear()` 关闭该控制器当前的提示。一个控制器同时显示一个 Toast，新调用会替换它之前打开的提示。加载类型默认不自动关闭，可通过更新时设置正数 `duration` 自动关闭，或调用 `handle.close()` 手动关闭。

在模块级调用点创建服务，并将桥接组件放在对应的 `TsukiProvider` 内：

```tsx
import { Button, ToastServiceBridge, TsukiProvider, createToastService } from '@ftsukic/tsuki'

const toastService = createToastService()

function AppRoot() {
  return (
    <TsukiProvider>
      <ToastServiceBridge service={toastService} />
      <AppContent />
    </TsukiProvider>
  )
}

function AppContent() {
  return (
    <Button
      onPress={() => {
        const handle = toastService.show({ message: '后台任务已完成' })
        handle.update({ type: 'success', duration: 1800 })
      }}
    >
      显示服务提示
    </Button>
  )
}
```

服务提供相同的 `show`、`loading`、`success`、`fail` 和 `clear` 方法。调用服务前必须在所属 Root 中挂载 `ToastServiceBridge`；未绑定的服务会抛出错误。

## 样式与主题

可通过 `TsukiProvider` 或 `ConfigProvider` 覆盖 `components.Toast`：

| Token               | 默认值      | 说明                                   |
| ------------------- | ----------- | -------------------------------------- |
| `backgroundColor`   | `'#111827'` | 提示容器背景色。                       |
| `textColor`         | `'#f9fafb'` | 提示文字和加载指示器颜色。             |
| `borderRadius`      | `12`        | 提示容器圆角。                         |
| `fontSize`          | `14`        | 提示文字字号，并随全局字号倍率缩放。   |
| `animationDuration` | `180` ms    | 进入和退出过渡时长。                   |
| `duration`          | `2000` ms   | 普通文字和状态提示的默认自动关闭时长。 |

NativeWind v4 与 v5 提供 `bg-tsuki-toast-background`、`text-tsuki-toast-text`、`rounded-tsuki-toast`、`duration-tsuki-toast`（过渡）和 `duration-tsuki-toast-duration`（默认自动关闭）。`className`/`classNames` 与 `style`/`styles` 可覆盖默认容器和命名插槽。

## 无障碍

Toast 使用非模态浮层，不隔离其他内容的无障碍焦点。容器默认使用 `accessibilityLiveRegion="polite"`；普通提示使用 `alert` 角色，加载提示使用 `progressbar` 角色并标记 `busy`。遮罩不会进入无障碍导航。消息应简洁明确；状态仅依靠图标表达时，可通过 `message` 提供文字说明。

## 边界与未支持 API

受控 Toast 收到计时、点击或返回键关闭请求后，仍会保持显示，直到调用方更新 `visible`。`overlay` 只控制遮罩外观，`forbidClick` 才会拦截背景触摸。`closeOnPressOverlay` 需要实际存在的遮罩，因此应与 `overlay` 或 `forbidClick` 一起使用。Toast 不提供队列或多条提示的并行布局；同一命令式控制器的新请求会替换当前请求。

## 示例

- [Playground 总览](../../../../packages/tsuki/src/toast/__fixtures__/overview.tsx)
- [基础消息](../../../../packages/tsuki/src/toast/__fixtures__/examples/basic.tsx)
- [提示类型](../../../../packages/tsuki/src/toast/__fixtures__/examples/types.tsx)
- [显示位置](../../../../packages/tsuki/src/toast/__fixtures__/examples/positions.tsx)
- [遮罩与点击行为](../../../../packages/tsuki/src/toast/__fixtures__/examples/interaction.tsx)
- [命令式 API](../../../../packages/tsuki/src/toast/__fixtures__/examples/imperative.tsx)
- [主题覆盖](../../../../packages/tsuki/src/toast/__fixtures__/examples/theme.tsx)
