import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import CustomClass from './examples/custom-class'
import Options from './examples/options'
import Orientation from './examples/orientation'
import Theme from './examples/theme'

export default function DividerOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '基础分隔线',
          description: '在两段内容之间显示主题边框色分隔线。',
          render: () => <Basic />,
        },
        {
          id: 'orientation',
          title: '方向',
          description: '在水平排列的文字之间放置纵向分隔线。',
          render: () => <Orientation />,
        },
        {
          id: 'options',
          title: '颜色、厚度和缩进',
          description: '查看局部颜色、线宽和水平缩进如何共同生效。',
          render: () => <Options />,
        },
        {
          id: 'theme',
          title: '主题覆盖',
          description: '通过 ConfigProvider 覆盖语义边框色和默认厚度。',
          render: () => <Theme />,
        },
        {
          id: 'custom-class',
          title: 'NativeWind 类名',
          description: '用语义危险色和 h-2 类名设置粗线。',
          render: () => <CustomClass />,
        },
      ]}
    />
  )
}
