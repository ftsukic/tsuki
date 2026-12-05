import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Arrow from './examples/arrow'
import Basic from './examples/basic'
import Center from './examples/center'
import Composition from './examples/composition'
import CustomClass from './examples/custom-class'
import Description from './examples/description'
import Disabled from './examples/disabled'
import Divider from './examples/divider'
import Group from './examples/group'
import GroupInset from './examples/group-inset'
import GroupTitle from './examples/group-title'
import Horizontal from './examples/horizontal'
import Interactive from './examples/interactive'
import Large from './examples/large'
import Leading from './examples/leading'
import LongContent from './examples/long-content'
import Required from './examples/required'
import Theme from './examples/theme'
import TitleExtra from './examples/title-extra'
import ValueExtra from './examples/value-extra'
import Vertical from './examples/vertical'

export default function CellOverview() {
  return (
    <FixtureOverview
      fullBleedExamples
      items={[
        {
          id: 'basic',
          title: '基础单元格',
          description: '在一行中显示标题和右侧值。',
          render: () => <Basic />,
        },
        {
          id: 'composition',
          title: '内容组合',
          description: '将自定义标题内容与辅助区域组合在同一行。',
          render: () => <Composition />,
        },
        {
          id: 'horizontal',
          title: '水平布局',
          description: '默认将标题与靠右的值显示在同一行。',
          render: () => <Horizontal />,
        },
        {
          id: 'vertical',
          title: '垂直布局',
          description: '将标题与值上下排列，并默认左对齐值。',
          render: () => <Vertical />,
        },
        {
          id: 'leading',
          title: '前置内容',
          description: '在标题前显示图标，并在主内容后附加金额。',
          render: () => <Leading />,
        },
        {
          id: 'description',
          title: '说明文字',
          description: '在标题下方显示较弱的辅助说明。',
          render: () => <Description />,
        },
        {
          id: 'title-extra',
          title: '标题附加内容',
          description: '在标题旁显示补充状态或标签。',
          render: () => <TitleExtra />,
        },
        {
          id: 'value-extra',
          title: '值附加内容',
          description: '在右侧值后面追加单位说明。',
          render: () => <ValueExtra />,
        },
        {
          id: 'required',
          title: '必填标记',
          description: '在标题前显示语义危险色的必填标记。',
          render: () => <Required />,
        },
        {
          id: 'arrow',
          title: '箭头方向',
          description: '查看向右、向下、向上和向左四种箭头。',
          render: () => <Arrow />,
        },
        {
          id: 'interactive',
          title: '交互状态',
          description: '点击单元格更新右侧计数并观察按压反馈。',
          render: () => <Interactive />,
        },
        {
          id: 'disabled',
          title: '禁用交互',
          description: '切换禁用状态并验证禁用时点击不会增加计数。',
          render: () => <Disabled />,
        },
        {
          id: 'center',
          title: '垂直居中',
          description: '让标题区域与较高的前置内容沿交叉轴居中。',
          render: () => <Center />,
        },
        {
          id: 'divider',
          title: '行分隔线',
          description: '比较自动分隔、隐藏分隔和强制显示分隔。',
          render: () => <Divider />,
        },
        {
          id: 'group',
          title: '单元格分组',
          description: '将相关设置行放入共享表面和边框中。',
          render: () => <Group />,
        },
        {
          id: 'group-title',
          title: '分组标题',
          description: '为 CellGroup 添加标题与右侧补充信息。',
          render: () => <GroupTitle />,
        },
        {
          id: 'group-inset',
          title: '缩进分组',
          description: '应用主题边距、圆角和裁剪来缩进分组。',
          render: () => <GroupInset />,
        },
        {
          id: 'large',
          title: '大号尺寸',
          description: '比较默认 normal 和 large 的字体与垂直间距。',
          render: () => <Large />,
        },
        {
          id: 'long-content',
          title: '长内容截断',
          description: '使用 titleLines 和 valueLines 限制显示行数。',
          render: () => <LongContent />,
        },
        {
          id: 'custom-class',
          title: '语义样式槽',
          description: '为 container 和 title 设置类名，并分别设置根与插槽样式。',
          render: () => <CustomClass />,
        },
        {
          id: 'theme',
          title: '局部主题',
          description: '在 ConfigProvider 中覆盖 Cell 的高度和水平内边距。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
