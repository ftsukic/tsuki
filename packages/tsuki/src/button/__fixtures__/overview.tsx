import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import CustomText from './examples/custom-text'
import IconExample from './examples/icon'
import NestedText from './examples/nested-text'
import PressFeedback from './examples/press-feedback'
import SemanticClasses from './examples/semantic-classes'
import Shapes from './examples/shapes'
import Sizes from './examples/sizes'
import States from './examples/states'
import TextCascade from './examples/text-cascade'
import Theme from './examples/theme'
import Variants from './examples/variants'

export default function ButtonOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '基础按钮',
          description: '点击按钮查看按压次数如何更新。',
          render: () => <Basic />,
        },
        {
          id: 'variants',
          title: '视觉变体',
          description: '比较实心、次级填充、描边、幽灵和链接样式。',
          render: () => <Variants />,
        },
        {
          id: 'sizes',
          title: '尺寸',
          description: '并排查看 small、medium 和 large 的高度与内边距。',
          render: () => <Sizes />,
        },
        {
          id: 'shapes',
          title: '形状',
          description: '查看默认、圆角胶囊和不同尺寸的圆形图标按钮。',
          render: () => <Shapes />,
        },
        {
          id: 'press-feedback',
          title: '按压反馈',
          description: '比较缩放、透明度、覆盖层和无动画反馈。',
          render: () => <PressFeedback />,
        },
        {
          id: 'states',
          title: '加载与禁用',
          description: '切换 loading 和 disabled，观察图标、按压计数与恢复状态。',
          render: () => <States />,
        },
        {
          id: 'icon',
          title: '前置图标',
          description: '在按钮文字前放置跟随主题前景色的图标。',
          render: () => <IconExample />,
        },
        {
          id: 'theme',
          title: '局部主题',
          description: '覆盖按钮高度、圆角和主色，查看作用域内的样式变化。',
          render: () => <Theme />,
        },
        {
          id: 'semantic-classes',
          title: '语义样式槽',
          description: '组合根类名、内容类名和原生样式。',
          render: () => <SemanticClasses />,
        },
        {
          id: 'text-cascade',
          title: '文本变体继承',
          description: '查看按钮上下文中的默认文字、显式变体和自定义颜色。',
          render: () => <TextCascade />,
        },
        {
          id: 'nested-text',
          title: '嵌套文本',
          description: '在按钮文字中嵌套 Text 并单独强调局部内容。',
          render: () => <NestedText />,
        },
        {
          id: 'custom-text',
          title: '自定义文字',
          description: '使用语义危险色覆盖按钮内容文字的默认颜色。',
          render: () => <CustomText />,
        },
      ]}
    />
  )
}
