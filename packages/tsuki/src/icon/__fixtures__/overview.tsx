import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Colors from './examples/colors'
import Custom from './examples/custom'
import Interactive from './examples/interactive'
import Sizes from './examples/sizes'
import TwoTone from './examples/two-tone'

export default function IconOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '内置图标',
          description: '通过内置名称渲染图标，并为静态图标提供无障碍标签。',
          render: () => <Basic />,
        },
        {
          id: 'sizes',
          title: '尺寸',
          description: '比较 16、默认 24 和 40 dp 的 SVG 尺寸。',
          render: () => <Sizes />,
        },
        {
          id: 'colors',
          title: '颜色',
          description: '比较主题前景色和主题主色。',
          render: () => <Colors />,
        },
        {
          id: 'two-tone',
          title: '双色图标',
          description: '使用当前主题的成功色与表面色组成双色图标。',
          render: () => <TwoTone />,
        },
        {
          id: 'custom',
          title: '自定义定义',
          description: '传入 Ant Design SVG 定义并旋转图标。',
          render: () => <Custom />,
        },
        {
          id: 'interactive',
          title: '交互与禁用',
          description: '比较可操作图标计数与可切换的禁用图标。',
          render: () => <Interactive />,
        },
      ]}
    />
  )
}
