import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Description from './examples/description'
import States from './examples/states'
import Cancel from './examples/cancel'
import CustomContent from './examples/custom-content'
import Imperative from './examples/imperative'
import Theme from './examples/theme'

export default function ActionSheetOverview() {
  return (
    <FixtureOverview
      mode="single"
      items={[
        {
          id: 'basic',
          title: '基础菜单',
          description: '打开底部操作面板并选择一项分享操作。',
          render: () => <Basic />,
        },
        {
          id: 'description',
          title: '说明与危险操作',
          description: '展示带补充说明和危险语义的操作项。',
          render: () => <Description />,
        },
        {
          id: 'states',
          title: '操作状态',
          description: '对比成功颜色、加载中、禁用和危险操作状态。',
          render: () => <States />,
        },
        {
          id: 'cancel',
          title: '取消行为',
          description: '比较自定义取消文案与隐藏取消行时的关闭方式。',
          render: () => <Cancel />,
        },
        {
          id: 'custom-content',
          title: '自定义内容',
          description: '在操作列表中插入由调用方提供的内容。',
          render: () => <CustomContent />,
        },
        {
          id: 'imperative',
          title: '命令式控制',
          description: '通过 useActionSheet 和根级服务读取操作结果。',
          render: () => <Imperative />,
        },
        {
          id: 'theme',
          title: '主题覆盖',
          description: '使用局部主题调整面板颜色、圆角、行高和取消区间距。',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
