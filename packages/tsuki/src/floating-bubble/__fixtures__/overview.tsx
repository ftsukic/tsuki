import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Controlled from './examples/controlled'
import Collapse from './examples/collapse'

export default function FloatingBubbleOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '基础拖动与吸附',
          description: '拖动气泡调整位置，松开后会吸附到最近的水平边缘。',
          render: () => <Basic />,
        },
        {
          id: 'controlled',
          title: '受控位置',
          description: '观察外部保存的偏移量，以及拖动后回传的最终位置。',
          render: () => <Controlled />,
        },
        {
          id: 'collapse',
          title: '停靠与收起',
          description: '停靠后向外拖动可收起气泡，点击露出的边缘可重新展开。',
          render: () => <Collapse />,
        },
      ]}
    />
  )
}
