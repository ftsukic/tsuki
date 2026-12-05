import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Confirm from './examples/confirm'
import Controlled from './examples/controlled'
import BeforeClose from './examples/before-close'
import CustomContent from './examples/custom-content'
import RoundButton from './examples/round-button'
import Theme from './examples/theme'
import Imperative from './examples/imperative'
import Multiple from './examples/multiple'

export default function DialogOverview() {
  return (
    <FixtureOverview
      mode="single"
      items={[
        {
          id: 'basic',
          title: '基础对话框',
          description: '打开标准对话框并查看标题与说明内容。',
          render: () => <Basic />,
        },
        {
          id: 'confirm',
          title: '确认操作',
          description: '展示确认与取消操作及其回调。',
          render: () => <Confirm />,
        },
        {
          id: 'controlled',
          title: '受控显示',
          description: '由外部状态控制打开和关闭，并接收显示变化。',
          render: () => <Controlled />,
        },
        {
          id: 'before-close',
          title: '关闭前校验',
          description: '异步检查关闭请求，并在允许时继续关闭。',
          render: () => <BeforeClose />,
        },
        {
          id: 'custom-content',
          title: '自定义内容',
          description: '在对话框中组合自定义子节点与操作。',
          render: () => <CustomContent />,
        },
        {
          id: 'round-button',
          title: '圆角操作按钮',
          description: '调整操作按钮样式，比较圆角按钮布局。',
          render: () => <RoundButton />,
        },
        {
          id: 'theme',
          title: '主题覆盖',
          description: '通过局部主题自定义对话框表面和尺寸。',
          render: () => <Theme />,
        },
        {
          id: 'imperative',
          title: '命令式控制',
          description: '使用组件内 hook 与根级服务打开对话框。',
          render: () => <Imperative />,
        },
        {
          id: 'multiple',
          title: '多次调用',
          description: '连续触发命令式调用并查看浮层替换行为。',
          render: () => <Multiple />,
        },
      ]}
    />
  )
}
