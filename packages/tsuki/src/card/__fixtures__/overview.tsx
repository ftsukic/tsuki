import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Composition from './examples/composition'
import CustomClass from './examples/custom-class'
import Footer from './examples/footer'
import Header from './examples/header'
import Sections from './examples/sections'
import Theme from './examples/theme'

export default function CardOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '基础卡片',
          description: '直接在 Card 根容器中放置主题文字。',
          render: () => <Basic />,
        },
        {
          id: 'sections',
          title: '分区组合',
          description: '按顺序组合 Header、Body 和 Footer。',
          render: () => <Sections />,
        },
        {
          id: 'header',
          title: '自定义标题区',
          description: '在标题区组合图标与多行文字。',
          render: () => <Header />,
        },
        {
          id: 'footer',
          title: '可操作页脚',
          description: '点击保存按钮切换已保存状态，再次点击可恢复。',
          render: () => <Footer />,
        },
        {
          id: 'composition',
          title: '卡片组合',
          description: '将卡片嵌套并与文本和布局组件组合使用。',
          render: () => <Composition />,
        },
        {
          id: 'custom-class',
          title: 'NativeWind 类名',
          description: '为卡片根节点与各分区设置语义安全的工具类。',
          render: () => <CustomClass />,
        },
        {
          id: 'theme',
          title: '局部主题',
          description: '覆盖根内边距、标题区内边距和分区间距。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
