import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Types from './examples/types'
import Sizes from './examples/sizes'
import Colors from './examples/colors'
import Vertical from './examples/vertical'
import Motion from './examples/motion'
import Theme from './examples/theme'

export default function LoadingOverview() {
  return (
    <FixtureOverview
      mode="all"
      items={[
        {
          id: 'basic',
          title: '基础用法',
          description: '查看默认圆弧指示器与文字说明的组合。',
          render: () => <Basic />,
        },
        {
          id: 'types',
          title: '指示器类型',
          description: '对比圆弧与八段旋转图标两种加载样式。',
          render: () => <Types />,
        },
        {
          id: 'sizes',
          title: '尺寸',
          description: '比较不同指示器直径带来的视觉差异。',
          render: () => <Sizes />,
        },
        {
          id: 'colors',
          title: '颜色',
          description: '使用主题语义色分别设置指示器和说明文字。',
          render: () => <Colors />,
        },
        {
          id: 'vertical',
          title: '垂直布局',
          description: '将指示器放在说明文字上方。',
          render: () => <Vertical />,
        },
        {
          id: 'motion',
          title: '动态效果',
          description: '比较默认旋转效果与减少动态效果时的静止状态。',
          render: () => <Motion />,
        },
        {
          id: 'theme',
          title: '主题覆盖',
          description: '通过局部主题调整尺寸、文字大小、间距和旋转周期。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
