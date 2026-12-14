import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import BothSides from './examples/both-sides'
import Group from './examples/group'

export default function SwipeCellOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '右侧操作',
          description: '左滑已弃用的兼容单元格，露出危险色的删除操作。',
          render: () => <Basic />,
        },
        {
          id: 'both-sides',
          title: '双向操作',
          description: '左侧提供主要操作，右侧提供删除操作。',
          render: () => <BothSides />,
        },
        {
          id: 'group',
          title: '分组',
          description: '用 SwipeCellGroup 组织多个单元格，打开一行时关闭其他行。',
          render: () => <Group />,
        },
      ]}
    />
  )
}
