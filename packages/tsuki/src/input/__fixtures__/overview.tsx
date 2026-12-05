import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Accessories from './examples/accessories'
import Basic from './examples/basic'
import Disabled from './examples/disabled'
import Multiline from './examples/multiline'
import Password from './examples/password'
import SemanticClasses from './examples/semantic-classes'
import Theme from './examples/theme'

export default function InputOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '基础输入',
          description: '输入邮箱地址并查看原生键盘与受控文本行为。',
          render: () => <Basic />,
        },
        {
          id: 'disabled',
          title: '禁用状态',
          description: '查看不可编辑输入框的禁用外观。',
          render: () => <Disabled />,
        },
        {
          id: 'password',
          title: '密码显隐',
          description: '切换 secureTextEntry，同时保留当前密码内容。',
          render: () => <Password />,
        },
        {
          id: 'multiline',
          title: '多行输入',
          description: '输入多行内容并观察实时字符数。',
          render: () => <Multiline />,
        },
        {
          id: 'accessories',
          title: '前后缀与校验',
          description: '编辑金额，查看前后缀、校验提示和错误边框。',
          render: () => <Accessories />,
        },
        {
          id: 'theme',
          title: '局部主题',
          description: '覆盖输入框高度与圆角，并使用主题主色标示边框。',
          render: () => <Theme />,
        },
        {
          id: 'semantic-classes',
          title: '语义样式槽',
          description: '分别设置容器、TextInput 和附件槽的类名与原生样式。',
          render: () => <SemanticClasses />,
        },
      ]}
    />
  )
}
