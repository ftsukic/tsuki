# ActionSheet 动作面板

## 介绍

`ActionSheet` 从屏幕底部展示一组操作，可包含标题、说明、操作项、自定义内容和独立的取消行。它基于 `Popup` 处理遮罩、底部过渡、安全区与 Android 返回键。

## 引入

从 `@ftsukic/tsuki` 导入组件：

```tsx
import { ActionSheet } from '@ftsukic/tsuki'

export function ShareAction({
  visible,
  setVisible,
}: {
  visible: boolean
  setVisible: (visible: boolean) => void
}) {
  return (
    <ActionSheet
      visible={visible}
      onVisibleChange={setVisible}
      title="分享文件"
      actions={[{ name: '复制链接' }, { name: '发送给联系人' }]}
    />
  )
}
```

## 代码演示

组件 Fixture 展示操作描述、状态、取消行为、自定义内容、命令式结果和局部主题。文末列出总览与全部可运行示例。

## API

`ActionSheetProps` 继承 React Native `ViewProps`，并单独定义 `children`、`style` 和 `className`。其他 `ViewProps` 会传到面板内部的内容 View。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `visible` | `boolean` | — | 受控显示状态。传入后，显示变化请求通过 `onVisibleChange` 报告。 |
| `defaultVisible` | `boolean` | `false` | 非受控模式的初始显示状态。 |
| `onVisibleChange` | `(visible: boolean) => void` | — | 报告操作选择、取消、遮罩或 Android 返回键引起的显示变化请求。 |
| `afterOpen`、`afterClose` | `() => void` | — | 面板进入或退出过渡完成后的回调。 |
| `closeOnBack` | `boolean` | `true` | 为 `true` 时 Android 返回键关闭面板；为 `false` 时消费该返回事件。 |
| `initialFocusRef`、`returnFocusRef` | `RefObject<View \| null>` | — | 交给 Popup 无障碍层管理的可选初始焦点与返回焦点。 |
| `title`、`description` | `ReactNode` | — | 可选标题和辅助说明。 |
| `actions` | `readonly ActionSheetAction[]` | `[]` | 操作项列表，按传入顺序显示。 |
| `cancelText` | `ReactNode` | `'Cancel'` | 独立取消行的内容；设为 `null` 可隐藏整行。 |
| `children` | `ReactNode` | — | 放在操作项之后、取消行之前的自定义内容，可与 `actions` 同时使用。字符串和数字使用 Tsuki `Text` 渲染。 |
| `closeOnSelect` | `boolean` | `true` | 选择可用操作后请求关闭面板。 |
| `closeOnPressOverlay` | `boolean` | `true` | 点击始终存在的遮罩时请求关闭面板。 |
| `safeAreaInsetBottom` | `boolean` | `true` | 将底部安全区内边距加入面板。 |
| `className`、`classNames` | — | — | 面板类名及语义插槽类名。 |
| `style`、`styles` | — | — | 面板原生样式及语义插槽原生样式。 |

每个 `ActionSheetAction` 包含必填的 `name: ReactNode`，并可设置 `description`、`color`、`disabled`、`loading`、`destructive` 和 `onPress(action, index)`。加载项和禁用项都不能选择；加载项还会显示 Loading 指示器。`destructive` 默认使用 `semantic.colorDanger`，显式 `color` 优先。操作回调先于关闭请求触发。

`classNames` 和 `styles` 使用同一组精确插槽键：`root`、`mask`、`wrapper`、`container`、`body`、`header`、`title`、`description`、`actionList`、`action`、`actionName`、`actionDescription`、`actionDivider`、`customContent`、`cancelGap`、`cancelDivider`、`cancel`、`cancelText`。`className` 和 `style` 设置 Popup 面板容器；具名插槽由 `classNames` 与 `styles` 控制。

## 命令式 API

`useActionSheet()` 返回绑定到最近 Tsuki Root 的控制器。`show(options)` 返回解析后的结果：

```tsx
import { Button, useActionSheet } from '@ftsukic/tsuki'

function ShareButton() {
  const actionSheet = useActionSheet()
  return (
    <Button
      onPress={async () => {
        const result = await actionSheet.show({
          title: '分享文件',
          actions: [{ name: '复制链接' }, { name: '删除', destructive: true }],
        })
        if ('action' in result) {
          console.log(result.action, result.index)
        }
      }}
    >
      分享
    </Button>
  )
}
```

`open(options)` 返回 `ActionSheetHandle`，其 `result` 是同一结果 Promise，并提供 `update(partialOptions)` 和 `close()`。控制器还提供 `show(options)` 与 `closeAll()`。选择操作时结果为 `{ action, index }`；取消、遮罩、返回键和程序关闭时结果为 `{ dismissed: true, reason }`，`reason` 为 `'cancel'`、`'overlay'`、`'back'` 或 `'programmatic'`。

模块级调用可创建 `ActionSheetService`，并在所属 `TsukiProvider` 内挂载 `ActionSheetServiceBridge`：

```tsx
import {
  ActionSheetServiceBridge,
  Button,
  TsukiProvider,
  createActionSheetService,
} from '@ftsukic/tsuki'

const actionSheetService = createActionSheetService()

function AppRoot() {
  return (
    <TsukiProvider>
      <ActionSheetServiceBridge service={actionSheetService} />
      <AppContent />
    </TsukiProvider>
  )
}

function AppContent() {
  const moveItem = async () => {
    return actionSheetService.show({
      title: '移动项目',
      actions: [{ name: '归档' }, { name: '删除', destructive: true }],
    })
  }

  return <Button onPress={() => void moveItem()}>选择操作</Button>
}
```

服务暴露 `open`、`show` 和 `closeAll`；未绑定的服务调用会返回被拒绝的 Promise。

## 样式与主题

可在最近的 `TsukiProvider` 或 `ConfigProvider` 中覆盖 `components.ActionSheet`：

| Token               | 默认值                                | 说明                           |
| ------------------- | ------------------------------------- | ------------------------------ |
| `backgroundColor`   | light: `'#ffffff'`；dark: `'#1f2937'` | 面板背景色。                   |
| `borderRadius`      | `16`                                  | 顶部圆角。                     |
| `itemMinHeight`     | `52`                                  | 操作项和取消行的最小高度。     |
| `cancelGap`         | `8`                                   | 操作列表与取消区域之间的间距。 |
| `animationDuration` | `240` ms                              | 底部进入和退出过渡时长。       |

NativeWind v4 与 v5 提供 `bg-tsuki-actionsheet-background`、`rounded-t-tsuki-actionsheet`、`rounded-tsuki-actionsheet`、`min-h-tsuki-actionsheet-item`、`mt-tsuki-actionsheet-cancel-gap` 和 `duration-tsuki-actionsheet`。操作文字、说明、分隔线与按压反馈使用 `semantic.colorForeground`、`colorMuted`、`colorBorder`、`colorDanger` 和 `colorSurface`。

## 无障碍

ActionSheet 使用模态浮层和 Popup 焦点隔离。操作项与取消行使用 button 语义；加载和禁用状态会设置对应的无障碍状态。可通过 `initialFocusRef` 和 `returnFocusRef` 指定打开及关闭后的焦点目标。操作名称应清楚说明结果，危险操作应保留明确的文字提示。

## 边界与未支持 API

声明式 `onVisibleChange` 只报告显示状态，不提供关闭原因；需要读取选中操作或取消原因时，使用 `useActionSheet` 或 `ActionSheetService` 的 Promise 结果。`closeOnSelect={false}` 会保留已选中的操作表，调用方需自行提供下一步关闭方式。`cancelText={null}` 隐藏取消行；遮罩和 Android 返回键仍按各自配置处理。

## 示例

- [Playground 总览](../../../../packages/tsuki/src/action-sheet/__fixtures__/overview.tsx)
- [基础操作](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/basic.tsx)
- [说明与危险操作](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/description.tsx)
- [操作状态](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/states.tsx)
- [取消与关闭](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/cancel.tsx)
- [自定义内容](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/custom-content.tsx)
- [命令式 API](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/imperative.tsx)
- [主题覆盖](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/theme.tsx)
