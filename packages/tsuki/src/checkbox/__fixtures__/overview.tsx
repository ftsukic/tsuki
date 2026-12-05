import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import ButtonVariant from './examples/button-variant'
import Group from './examples/group'
import Indeterminate from './examples/indeterminate'
import Options from './examples/options'
import Shapes from './examples/shapes'
import Theme from './examples/theme'
import ToggleAll from './examples/toggle-all'

export default function CheckboxOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '设置项',
          description: '在 Cell 设置行中切换独立选项。',
          render: () => <Basic />,
        },
        {
          id: 'shapes',
          title: '形状',
          description: '比较 square 和 round 指示框。',
          render: () => <Shapes />,
        },
        {
          id: 'indeterminate',
          title: '半选状态',
          description: '显示 mixed 无障碍状态和减号图标。',
          render: () => <Indeterminate />,
        },
        {
          id: 'group',
          title: '多选分组',
          description: '使用受控子项与横向布局。',
          render: () => <Group />,
        },
        {
          id: 'toggle-all',
          title: '全选操作',
          description: '通过 Group ref 选择、清除和反选。',
          render: () => <ToggleAll />,
        },
        {
          id: 'options',
          title: 'Options 数据',
          description: '用选项数组生成多选项。',
          render: () => <Options />,
        },
        {
          id: 'button-variant',
          title: '按钮变体',
          description: '比较实心和描边的等宽按钮选择。',
          render: () => <ButtonVariant />,
        },
        {
          id: 'theme',
          title: '主题 Token',
          description: '覆盖指示框尺寸、间距和主色。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
