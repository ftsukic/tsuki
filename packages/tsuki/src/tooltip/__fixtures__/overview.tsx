import { FloatingScrollView } from '@ftsukic/tsuki'
import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Placements from './examples/placements'
import Scrolling from './examples/scrolling'
import Theme from './examples/theme'

export default function TooltipOverview() {
  return (
    <FixtureOverview
      mode="all"
      ScrollComponent={FloatingScrollView}
      items={[
        {
          id: 'basic',
          title: '基础提示',
          description: '长按按钮查看提示，并体验提示自动关闭。',
          render: () => <Basic />,
        },
        {
          id: 'placements',
          title: '位置与对齐',
          description: '比较提示相对触发按钮的位置和对齐方式。',
          render: () => <Placements />,
        },
        {
          id: 'scrolling',
          title: '滚动中的锚点',
          description: '比较滚动时跟随触发项或自动关闭的行为。',
          render: () => <Scrolling />,
        },
        {
          id: 'theme',
          title: '主题与样式',
          description: '使用语义主题和 NativeWind 类定制提示气泡。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
