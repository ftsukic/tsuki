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
      items={[
        {
          id: 'basic',
          title: '基础表面',
          description: '对比默认表面容器与自定义底色和大圆角的表面。',
          render: () => <Basic />,
        },
        {
          id: 'overflow',
          title: '内容裁剪',
          description: '上下对比隐藏与显示溢出，观察内容是否被圆角边界裁剪。',
          render: () => <Overflow />,
        },
        {
          id: 'bordered',
          title: '边框与间距',
          description: '对比主题细边框与主色粗边框，并观察子内容之间的间距。',
          render: () => <Bordered />,
        },
        {
          id: 'padding',
          title: '内边距对比',
          description: '对比紧凑、默认和宽松内边距下内容块与边缘的距离。',
          render: () => <Padding />,
        },
        {
          id: 'inset',
          title: '水平缩进',
          description: '在父容器边界内对比贴边表面与按主题间距缩进的表面。',
          render: () => <Inset />,
        },
        {
          id: 'theme',
          title: '局部主题',
          description: '对比默认内边距和圆角与局部覆盖后的更大尺寸。',
          render: () => <Theme />,
        },
        {
          id: 'custom-class',
          title: 'NativeWind 类名',
          description: '使用语义类构建包含标题、说明和提示标签的主题安全卡片。',
          render: () => <CustomClass />,
        },
      ]}
    />
  )
}
