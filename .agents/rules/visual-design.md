# 视觉设计规则

## Arco Design Mobile 视觉标尺

- Light / Dark 默认语义色以 `theme/defaults.ts` 为准。页面底色使用 `colorBackground`，容器使用 `colorSurface` / `colorSurfaceElevated`，控件填充使用 `colorFill`，强填充使用 `colorFillStrong`，边界使用 `colorBorder`。不得用临时硬编码色替代这些语义值。
- Light 色板：`colorPrimary #165DFF`、`colorPrimaryForeground #fff`、`colorSuccess #00B42A`、`colorWarning #FF7D00`、`colorDanger #F53F3F`、`colorForeground #1D2129`、`colorMuted #4E5969`、`colorBackground #fff`、`colorSurface #F7F8FA`、`colorSurfaceElevated #fff`、`colorFill #F2F3F5`、`colorFillStrong #E5E6EB`、`colorBorder #E5E6EB`、`colorOverlay rgba(0,0,0,.45)`。
- Dark 色板：`colorPrimary #3C7EFF`、`colorPrimaryForeground #fff`、`colorSuccess #27C346`、`colorWarning #FF9626`、`colorDanger #F76560`、`colorForeground #F2F3F5`、`colorMuted #A9AEB8`、`colorBackground #17171A`、`colorSurface #232324`、`colorSurfaceElevated #2E2E30`、`colorFill #2E2E30`、`colorFillStrong #3D3D40`、`colorBorder #3A3A3C`、`colorOverlay rgba(0,0,0,.6)`。
- 尺寸密度：主交互触控目标 44px；分段控件 28/34/40px，搜索 36px；Tag 20/24/28px；Badge 点 8px、胶囊 16px（最小宽 16、水平内边距 4）；Avatar 20/28/36/44/56px。
- 字号标尺：10–11px 用于 Badge 和紧凑 Tag，12px 用于辅助说明，14px 用于正文及常规控件文案，16px 用于标题。选中项使用 600 字重及高对比前景，未选中项使用 400 字重和次级前景。
- 圆角标尺：Tag/方形 Avatar 2–4px；常规控件 6–8px；Card/Dialog 12px、Popup/ActionSheet 16px；圆形/胶囊使用全圆角。浮层和 Segmented 滑块使用轻阴影（iOS 黑色 8% opacity、垂直偏移 1px、半径 2px；Android elevation 2）。

## 语义槽位与样式优先级

- `classNames` / `styles` 使用描述职责的槽位名：`root`、`content`、`label` / `text`、`title` / `subtitle` / `description`、`icon` / `prefix` / `suffix`、`indicator`、`item` / `option`、`extra` / `action`、`close` / `clear`。禁止 `box1`、`innerView`、`wrapper2` 等位置名。
- `style` / `className` 始终映射根槽位；复用已有组件 contract，不因槽位标准化移除兼容 props。优先级为默认主题样式 < `classNames.<slot>` / `className` < `styles.<slot>` < `style`（仅 root）。NativeWind 类名冲突按 `cn` 合并规则处理，原生 inline style 后应用者覆盖先应用者。
- 交互组件应保留适用的受控/非受控、复合组件、ref 和无障碍语义，具体公共 API 遵循 `api-design.md`。

## React Native 跨端强制约束

1. 接受文本 `ReactNode` 的容器必须递归处理数组/嵌套数组，将 `string`、`number`、`bigint` 安全放入 `<Text>`，包含 JSX 插值数组，不能让裸文本进入 `<View>`。
2. 不依赖 `<View>` / `<Pressable>` 向后代 `<Text>` 继承 `text-*`；字号、颜色、字重必须显式传入文本节点或经 `TextClassContext` 消费。
3. 固定小盒内禁止同时使用 `adjustsFontSizeToFit` 与 `lineHeight=size`；Android 可能将文字缩成极小字号。通过居中布局及按字符数选择字号实现适配。
4. `renderExtra` 和其他自定义插槽不得锁死固定像素宽高；自定义内容按内容自适应，默认渲染才可使用固定尺寸。
5. 动效使用 Reanimated 并接入 `MotionConfig` / `useMotionConfig` 或 `useMotionValue`，遵循 `reducedMotion`；动画 SharedValue 不进入静态类名合并。

## 验收闭环

- 静态门禁和聚焦单测通过，Fixture 与文档同步。
- 在 Playground 的真机或模拟器检查 Android / iOS 的浅色、深色渲染，确认填充层次可见、文字无裁切、没有裸文本红屏。静态检查通过不能代替运行时走查。
