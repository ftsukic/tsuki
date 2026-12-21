import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'

export default function MessageOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '消息类型',
          description: '展示顶部消息的五种语义状态与自定义安全区偏移。',
          render: () => <Basic />,
        },
      ]}
    />
  )
}
