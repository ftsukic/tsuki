import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Cascade from './examples/cascade'
import DarkMode from './examples/dark-mode'
import DeepNested from './examples/deep-nested'
import Nested from './examples/nested'
import Override from './examples/override'
import Theme from './examples/theme'
import Variants from './examples/variants'

export default function TextOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '基础文本',
          description: '使用主题前景色渲染一段普通正文。',
          render: () => <Basic />,
        },
        {
          id: 'variants',
          title: '文本变体',
          description: '比较正文、标签、说明文字、标题和大标题的排版。',
          render: () => <Variants />,
        },
        {
          id: 'nested',
          title: '嵌套文本',
          description: '在同一文本流中加粗局部内容。',
          render: () => <Nested />,
        },
        {
          id: 'cascade',
          title: '上下文继承',
          description: '通过 TextClassContext 为后代文本提供语义主色。',
          render: () => <Cascade />,
        },
        {
          id: 'override',
          title: '类名覆盖',
          description: '查看当前 Text 的 className 如何覆盖继承类名。',
          render: () => <Override />,
        },
        {
          id: 'deep-nested',
          title: '多层嵌套',
          description: '让深层 Text 继承父级上下文并设置自己的语义颜色。',
          render: () => <DeepNested />,
        },
        {
          id: 'theme',
          title: '局部主题',
          description: '在 ConfigProvider 作用域中切换主题主色。',
          render: () => <Theme />,
        },
        {
          id: 'dark-mode',
          title: '深色主题',
          description: '在有边框和留白的深色表面上预览主题文字颜色。',
          render: () => <DarkMode />,
        },
      ]}
    />
  )
}
