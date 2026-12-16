import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import ButtonVariant from './examples/button-variant'
import Disabled from './examples/disabled'
import Group from './examples/group'
import Options from './examples/options'
import Shapes from './examples/shapes'
import Theme from './examples/theme'

export default function RadioOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '基础用法',
          description: '在 Cell 设置行中使用单选框。',
          render: () => <Basic />,
        },
        {
          id: 'shapes',
          title: '形状',
          description: '比较圆点、圆形和方形指示器。',
          render: () => <Shapes />,
        },
        {
          id: 'group',
          title: '单选框分组',
          description: '从受控的单选框子项中选择一个值。',
          render: () => <Group />,
        },
        {
          id: 'options',
          title: '选项数据',
          description: '根据选项数组渲染可选项。',
          render: () => <Options />,
        },
        {
          id: 'button-variant',
          title: '按钮样式',
          description: '使用等宽按钮样式展示选项。',
          render: () => <ButtonVariant />,
        },
        {
          id: 'disabled',
          title: '禁用状态',
          description: '禁用单个选项或整个分组。',
          render: () => <Disabled />,
        },
        {
          id: 'theme',
          title: '主题 Token',
          description: '覆盖单选框尺寸、间距和动画 Token。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
