import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import OrganizationPath from './examples/organization'

export default function BreadcrumbOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'organization',
          title: '组织架构路径',
          description: '点击组织路径以更新当前查看部门，并查看末级强调与长文本截断。',
          render: () => <OrganizationPath />,
        },
      ]}
    />
  )
}
