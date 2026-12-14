import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Alignment from './examples/align'
import Basic from './examples/basic'
import Vertical from './examples/vertical'

export default function FlexOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '基础布局',
          description: '用已弃用的 Flex 包装在带间距的一行内排列主题色块。',
          render: () => <Basic />,
        },
        {
          id: 'vertical',
          title: '垂直布局',
          description: '通过 flexDirection 将色块纵向堆叠并保持统一间距。',
          render: () => <Vertical />,
        },
        {
          id: 'align',
          title: '对齐',
          description: '使用不同高度的表面块查看 center 对齐效果。',
          render: () => <Alignment />,
        },
      ]}
    />
  )
}
