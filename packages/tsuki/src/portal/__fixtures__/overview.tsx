import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import HostLifecycle from './examples/host-lifecycle'
import NamedHost from './examples/named-host'
import Multiple from './examples/multiple'
import Theme from './examples/theme'

export default function PortalOverview() {
  return (
    <FixtureOverview
      mode="single"
      items={[
        {
          id: 'basic',
          title: '基础 Portal',
          description: '在默认 Host 中挂载和移除内容。',
          render: () => <Basic />,
        },
        {
          id: 'multiple',
          title: '多个 Portal',
          description: '同时更新多个 Portal 条目并控制它们的挂载。',
          render: () => <Multiple />,
        },
        {
          id: 'named-host',
          title: '命名 Host',
          description: '将内容渲染到局部命名 Host 的边界内。',
          render: () => <NamedHost />,
        },
        {
          id: 'host-lifecycle',
          title: 'Host 生命周期',
          description: '卸载并恢复 Host，观察 Portal 条目的恢复。',
          render: () => <HostLifecycle />,
        },
        {
          id: 'theme',
          title: '主题桥接',
          description: '切换局部主题并查看 Portal 中的颜色变化。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
