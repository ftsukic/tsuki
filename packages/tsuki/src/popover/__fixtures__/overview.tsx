import { FloatingScrollView } from '@ftsukic/tsuki'
import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Interactive from './examples/interactive'
import Placements from './examples/placements'
import Scrolling from './examples/scrolling'
import Theme from './examples/theme'

export default function PopoverOverview() {
  return (
    <FixtureOverview
      mode="all"
      ScrollComponent={FloatingScrollView}
      items={[
        {
          id: 'basic',
          title: '基础弹出面板',
          description: '点击按钮打开面板，并从面板外部关闭。',
          render: () => <Basic />,
        },
        {
          id: 'interactive',
          title: '交互内容',
          description: '在面板中选择操作，查看结果并关闭面板。',
          render: () => <Interactive />,
        },
        {
          id: 'placements',
          title: '位置与避让',
          description: '比较四个方向的定位和碰撞避让。',
          render: () => <Placements />,
        },
        {
          id: 'scrolling',
          title: '滚动中的锚点',
          description: '比较面板跟随触发项或在滚动开始时关闭。',
          render: () => <Scrolling />,
        },
        {
          id: 'theme',
          title: '主题与样式',
          description: '覆盖弹出面板的语义颜色和样式。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
