import { LabScreen, LabSection } from '@/components/interaction-lab/common/lab-screen'
import { NestedScrollLab } from '@/components/interaction-lab/gesture/nested-scroll-lab'
import { PanLab } from '@/components/interaction-lab/gesture/pan-lab'
import { ResistanceLab } from '@/components/interaction-lab/gesture/resistance-lab'
import { SnapLab } from '@/components/interaction-lab/gesture/snap-lab'
import { SwipeLab } from '@/components/interaction-lab/gesture/swipe-lab'
import { Text } from '@ftsukic/tsuki'

export default function GestureLab() {
  return (
    <LabScreen title="手势实验室" description="探索原生拖动、滑动、阻尼、吸附和滚动协调。">
      <LabSection title="手势运行时">
        <Text>
          这些实验使用 Tsuki v2 的拖动和滑动运行时。手势动画在 UI
          线程执行，下方数据会随方向、生命周期或释放事件更新。
        </Text>
      </LabSection>
      <PanLab />
      <SwipeLab />
      <ResistanceLab />
      <SnapLab />
      <NestedScrollLab />
    </LabScreen>
  )
}
