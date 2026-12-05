import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Alignment from './examples/align'
import Basic from './examples/basic'
import CustomClass from './examples/custom-class'
import Vertical from './examples/vertical'
import Wrap from './examples/wrap'

export default function SpaceOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '水平间距',
          description: '用主题表面块展示水平排列及子项间距。',
          render: () => <Basic />,
        },
        {
          id: 'vertical',
          title: '垂直间距',
          description: '让主题表面块纵向堆叠，并保持统一间距。',
          render: () => <Vertical />,
        },
        {
          id: 'wrap',
          title: '自动换行',
          description: '收窄容器并排列标签，观察子项如何换行。',
          render: () => <Wrap />,
        },
        {
          id: 'align',
          title: '交叉轴对齐',
          description: '使用不同高度的表面块查看 center 对齐效果。',
          render: () => <Alignment />,
        },
        {
          id: 'custom-class',
          title: 'NativeWind 类名',
          description: '通过 className 将方向设为纵向并设置间距。',
          render: () => <CustomClass />,
        },
      ]}
    />
  )
}
