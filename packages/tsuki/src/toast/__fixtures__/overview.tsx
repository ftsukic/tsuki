import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Types from './examples/types'
import Positions from './examples/positions'
import Interaction from './examples/interaction'
import Imperative from './examples/imperative'
import Theme from './examples/theme'

export default function ToastOverview() {
  return (
    <FixtureOverview
      mode="single"
      items={[
        {
          id: 'basic',
          title: '基础提示',
          description: '展示一条简短消息，并在指定时长后自动关闭。',
          render: () => <Basic />,
        },
        {
          id: 'types',
          title: '提示类型',
          description: '切换普通文字、加载中、成功和失败状态，并可手动关闭。',
          render: () => <Types />,
        },
        {
          id: 'positions',
          title: '显示位置',
          description: '分别将提示放在页面顶部、中间或底部。',
          render: () => <Positions />,
        },
        {
          id: 'interaction',
          title: '遮罩与点击',
          description: '体验阻止背景点击、点击提示和点击遮罩关闭。',
          render: () => <Interaction />,
        },
        {
          id: 'imperative',
          title: '命令式控制',
          description: '通过 useToast 和根级服务打开、更新与关闭提示。',
          render: () => <Imperative />,
        },
        {
          id: 'theme',
          title: '主题覆盖',
          description: '查看局部 Toast 主题 token 对背景、文字、圆角和时长的影响。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
