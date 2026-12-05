import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Bordered from './examples/bordered'
import CustomClass from './examples/custom-class'
import Inset from './examples/inset'
import Overflow from './examples/overflow'
import Padding from './examples/padding'
import Theme from './examples/theme'

export default function SurfaceOverview() {
  return (
    <FixtureOverview
      fullBleedExamples
      items={[
        {
          id: 'basic',
          title: '基础表面',
          description: '使用主题表面色、圆角和默认内边距承载内容。',
          render: () => <Basic />,
        },
        {
          id: 'overflow',
          title: '内容裁剪',
          description: '并排比较隐藏和可见溢出对圆角边界的影响。',
          render: () => <Overflow />,
        },
        {
          id: 'bordered',
          title: '自定义边框',
          description: '调整边框颜色与宽度，并用 gap 区分子内容。',
          render: () => <Bordered />,
        },
        {
          id: 'padding',
          title: '内边距',
          description: '扩大内边距，观察内容与容器边界的距离。',
          render: () => <Padding />,
        },
        {
          id: 'inset',
          title: '水平缩进',
          description: '比较全宽表面与使用主题间距的 inset 表面。',
          render: () => <Inset />,
        },
        {
          id: 'theme',
          title: '局部主题',
          description: '在当前配色方案中覆盖表面内边距和圆角。',
          render: () => <Theme />,
        },
        {
          id: 'custom-class',
          title: 'NativeWind 类名',
          description: '通过语义类设置主题安全的表面、边框和文字样式。',
          render: () => <CustomClass />,
        },
      ]}
    />
  )
}
