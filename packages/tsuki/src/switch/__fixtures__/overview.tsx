import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import BeforeChange from './examples/before-change'
import Controlled from './examples/controlled'
import CustomValues from './examples/custom-values'
import Sizes from './examples/sizes'
import States from './examples/states'
import Theme from './examples/theme'

export default function SwitchOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: '设置项',
          description: '在 Cell 设置行中切换通知。',
          render: () => <Basic />,
        },
        {
          id: 'controlled',
          title: '受控状态',
          description: '由页面状态控制开关值。',
          render: () => <Controlled />,
        },
        {
          id: 'sizes',
          title: '尺寸',
          description: '比较预设尺寸与自定义高度。',
          render: () => <Sizes />,
        },
        {
          id: 'states',
          title: '禁用与加载',
          description: '检查 disabled 和 loading 的交互边界。',
          render: () => <States />,
        },
        {
          id: 'custom-values',
          title: '自定义值',
          description: '使用 enabled / disabled 等非布尔值。',
          render: () => <CustomValues />,
        },
        {
          id: 'before-change',
          title: '异步确认',
          description: '确认期间显式控制 loading。',
          render: () => <BeforeChange />,
        },
        {
          id: 'theme',
          title: '主题 Token',
          description: '覆盖开关尺寸和非激活轨道颜色。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
