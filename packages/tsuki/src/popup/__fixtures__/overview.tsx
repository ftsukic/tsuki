import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import Positions from './examples/positions'
import Controlled from './examples/controlled'
import Overlay from './examples/overlay'
import Round from './examples/round'
import SafeArea from './examples/safe-area'
import Keyboard from './examples/keyboard'
import ScrollContent from './examples/scroll-content'
import Theme from './examples/theme'
import NestedOverlay from './examples/nested-overlay'
import SwiperBasic from './examples/swiper-basic'
import SwiperDirections from './examples/swiper-directions'
import SwiperScroll from './examples/swiper-scroll'

export default function PopupOverview() {
  return (
    <FixtureOverview
      mode="single"
      items={[
        {
          id: 'basic',
          title: '基础面板',
          description: '从底部打开自定义面板并从面板内关闭。',
          render: () => <Basic />,
        },
        {
          id: 'positions',
          title: '五种位置',
          description: '切换居中、边缘和侧边面板布局。',
          render: () => <Positions />,
        },
        {
          id: 'controlled',
          title: '受控可见性',
          description: '统计关闭请求，并选择接受或拒绝请求。',
          render: () => <Controlled />,
        },
        {
          id: 'overlay',
          title: '遮罩关闭',
          description: '比较遮罩点击关闭与保留面板的行为。',
          render: () => <Overlay />,
        },
        {
          id: 'round',
          title: '圆角底部面板',
          description: '查看底部面板的方向性圆角主题。',
          render: () => <Round />,
        },
        {
          id: 'safe-area',
          title: '安全区域',
          description: '比较顶部和底部面板的安全区域内边距。',
          render: () => <SafeArea />,
        },
        {
          id: 'keyboard',
          title: '键盘避让',
          description: '在面板中输入表单并提交关闭。',
          render: () => <Keyboard />,
        },
        {
          id: 'scroll-content',
          title: '可滚动内容',
          description: '在面板中滚动长内容并使用面板内关闭操作。',
          render: () => <ScrollContent />,
        },
        {
          id: 'theme',
          title: '主题定制',
          description: '覆盖 Popup 的背景、遮罩、圆角和动画时长。',
          render: () => <Theme />,
        },
        {
          id: 'nested-overlay',
          title: '嵌套浮层',
          description: '打开 Dialog 和 Portal，并在关闭 Popup 时清理浮层。',
          render: () => <NestedOverlay />,
        },
        {
          id: 'swiper-basic',
          title: '手势拖动关闭',
          description: '通过拖动、遮罩和关闭按钮关闭底部面板，并切换距离阈值。',
          render: () => <SwiperBasic />,
        },
        {
          id: 'swiper-directions',
          title: '多方向拖动',
          description: '切换面板位置、允许的拖动方向和过度拖动阻力。',
          render: () => <SwiperDirections />,
        },
        {
          id: 'swiper-scroll',
          title: '滚动与拖动协调',
          description: '在长列表中比较面板拖动与仅拖动顶部把手的交互。',
          render: () => <SwiperScroll />,
        },
      ]}
    />
  )
}
