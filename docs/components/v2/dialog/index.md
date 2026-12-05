# Dialog 对话框

## 介绍

`Dialog` 是基于当前 Tsuki 根节点 Overlay Registry 的模态提示框，适用于确认、取消和自定义内容场景。支持受控可见状态、异步关闭校验、键盘避让、焦点管理，以及 Hook 和服务两种命令式入口。

## 引入

```tsx
import { Button, Dialog } from '@ftsukic/tsuki'
```

## 代码演示

```tsx
function DeleteButton() {
  const [visible, setVisible] = useState(false)

  return (
    <>
      <Button onPress={() => setVisible(true)}>删除项目</Button>
      <Dialog
        visible={visible}
        onVisibleChange={setVisible}
        title="删除项目？"
        message="此操作无法撤销。"
        showCancelButton
        onConfirm={deleteItem}
      />
    </>
  )
}
```

## 声明式 API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `visible` | `boolean` | — | 传入后启用受控模式；组件通过 `onVisibleChange` 请求变化，不自行修改该值。 |
| `defaultVisible` | `boolean` | `false` | 非受控模式的初始状态。 |
| `onVisibleChange` | `(visible: boolean) => void` | — | 报告按钮、遮罩或 Android Back 发出的状态请求。 |
| `afterOpen`, `afterClose` | `() => void` | — | 进入或退出过渡完成后调用。 |
| `title`, `message`, `children`, `footer` | `ReactNode` | — | 标题、正文和页脚。只要定义了 `children` 就替代 `message`；定义 `footer` 后替代默认按钮。 |
| `width` | `DimensionValue` | 主题 token | 可选的面板宽度覆盖。 |
| `theme` | `'default' \| 'round-button'` | `'default'` | 使用默认操作按钮或胶囊形操作按钮。 |
| `showConfirmButton` | `boolean` | `true` | 未提供自定义页脚时是否显示确认按钮。 |
| `showCancelButton` | `boolean` | `false` | 未提供自定义页脚时是否显示取消按钮。 |
| `confirmButtonText`, `cancelButtonText` | `ReactNode` | `'确认'`、`'取消'` | 默认操作按钮文案。 |
| `confirmButtonDisabled`, `cancelButtonDisabled` | `boolean` | `false` | 禁用对应的默认操作按钮。 |
| `overlay` | `boolean` | `true` | 是否显示遮罩；关闭遮罩不会取消模态行为。 |
| `closeOnPressOverlay` | `boolean` | `false` | 点击遮罩时是否请求关闭；请求通过 `beforeClose('overlay')`。 |
| `closeOnBack` | `boolean` | `true` | Android Back 是否请求关闭；请求通过 `beforeClose('back')`。 |
| `keyboardAvoiding` | `boolean` | `true` | 使用 KeyboardAvoidingView 将对话框保持在软键盘上方。 |
| `beforeClose` | `(reason: DialogDismissReason) => boolean \| void \| Promise<boolean \| void>` | — | 在确认、取消、遮罩或 Back 关闭前执行。返回 `false`、抛错或拒绝 Promise 会保持打开。 |
| `onConfirm`, `onCancel` | `() => void` | — | 对应业务回调，在 `beforeClose` 之前调用。 |
| `initialFocusRef`, `returnFocusRef` | `RefObject<ComponentRef<typeof View> \| null>` | — | 打开和关闭时可选的无障碍焦点目标。 |
| `className`, `style` | `string`, `StyleProp<ViewStyle>` | — | 设置对话框面板。 |
| `classNames` | `DialogClassNames` | — | `root`、`mask`、`container`、`header`、`title`、`body`、`message`、`footer`、`cancelButton`、`confirmButton` 的 NativeWind 类。 |
| `styles` | `DialogStyles` | — | 上述语义槽位对应的 React Native 样式。 |
| React Native View 属性 | `ViewProps` | — | 继承 View 属性并应用于对话框面板，也包含 `testID` 和无障碍属性。 |

Dialog 继承 React Native `ViewProps`，属性应用于面板，ref 指向面板原生 View。面板受视口约束；较长正文在面板内滚动。异步 `beforeClose` 执行期间，当前操作显示加载状态，Registry 将条目标记为忙碌，并阻止重复操作、遮罩点击和 Android Back。

## 命令式 API

### 当前树中的 Hook

`useDialog()` 直接绑定最近的 Tsuki 根节点和 `ConfigProvider`，无需桥接组件：

```tsx
import { Button, useDialog } from '@ftsukic/tsuki'

function DeleteButton() {
  const dialog = useDialog()
  return (
    <Button
      onPress={async () => {
        const result = await dialog.confirm({ title: '删除项目？' })
        if (result.action === 'confirm') {
          // 执行删除
        }
      }}
    >
      删除
    </Button>
  )
}
```

### 根级服务

模块级调用方先创建服务，再将 `DialogServiceBridge` 挂在匹配的 `TsukiProvider` 内：

```tsx
import { DialogServiceBridge, createDialogService } from '@ftsukic/tsuki'

const dialogService = createDialogService()

function AppRoot() {
  return (
    <TsukiProvider>
      <DialogServiceBridge service={dialogService} />
      <App />
    </TsukiProvider>
  )
}
```

`useDialog()` 与 `createDialogService()` 都提供 `alert`、`confirm`、`open`、`closeAll`。`alert(options)` 和 `confirm(options)` 返回 `Promise<DialogResult>`，结果为确认、取消，或带有 `overlay`、`back`、`programmatic` 原因的关闭结果。`open(options)` 返回带 `update(partialOptions)`、`close()` 和 `result` 的 `DialogHandle`。`closeAll()` 会将活动请求以 programmatic 关闭结果结算。未绑定的服务调用会返回 rejected Promise。

## 样式与主题

| Token               | 默认值                         | 说明                           |
| ------------------- | ------------------------------ | ------------------------------ |
| `width`             | `320`                          | 面板宽度。                     |
| `borderRadius`      | `12`                           | 面板圆角。                     |
| `backgroundColor`   | 浅色 `#ffffff`；深色 `#1f2937` | 面板背景。                     |
| `overlayColor`      | `rgba(0, 0, 0, 0.45)`          | 遮罩颜色。                     |
| `titleFontSize`     | `16`                           | 标题字号。                     |
| `messageFontSize`   | `14`                           | 正文字号。                     |
| `contentPadding`    | `20`                           | 标题、正文和操作区域的内边距。 |
| `buttonHeight`      | `48`                           | 操作按钮高度。                 |
| `animationDuration` | `200ms`                        | 过渡动画时长。                 |

在 `ConfigProvider` 中通过 `components.Dialog` 覆盖 token。NativeWind v4/v5 包含 `w-tsuki-dialog`、`rounded-tsuki-dialog`、`bg-tsuki-dialog-background`、`bg-tsuki-dialog-overlay`、内容内边距和文字类。按钮区域使用 `h-tsuki-dialog-button` 和 `min-h-tsuki-dialog-button`。动画通过独立过渡层执行。

## 无障碍

Dialog 将面板作为模态对话框进行隔离，默认角色为 alert；React Native View 无障碍属性会应用到面板。长内容可在内部滚动。需要时使用 `initialFocusRef` 和 `returnFocusRef` 管理焦点，并为自定义正文和页脚控件提供标签。

## 边界与未支持 API

定义 `footer` 后默认确认/取消按钮不会渲染。命令式服务必须有匹配根节点中的 `DialogServiceBridge`。组件不把内部遮罩或布局层作为独立公共组件导出。

## 示例

- [Fixture 总览](../../../../packages/tsuki/src/dialog/__fixtures__/overview.tsx)
- [基础提示](../../../../packages/tsuki/src/dialog/__fixtures__/examples/basic.tsx)
- [确认与取消](../../../../packages/tsuki/src/dialog/__fixtures__/examples/confirm.tsx)
- [受控关闭请求](../../../../packages/tsuki/src/dialog/__fixtures__/examples/controlled.tsx)
- [异步关闭校验](../../../../packages/tsuki/src/dialog/__fixtures__/examples/before-close.tsx)
- [自定义内容](../../../../packages/tsuki/src/dialog/__fixtures__/examples/custom-content.tsx)
- [圆角操作按钮](../../../../packages/tsuki/src/dialog/__fixtures__/examples/round-button.tsx)
- [主题覆盖](../../../../packages/tsuki/src/dialog/__fixtures__/examples/theme.tsx)
- [命令式 API](../../../../packages/tsuki/src/dialog/__fixtures__/examples/imperative.tsx)
- [多个服务](../../../../packages/tsuki/src/dialog/__fixtures__/examples/multiple.tsx)
