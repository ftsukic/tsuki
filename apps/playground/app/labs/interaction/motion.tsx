import { LabScreen, LabSection } from '@/components/interaction-lab/common/lab-screen'
import { DecayLab } from '@/components/interaction-lab/motion/decay-lab'
import { InterruptionLab } from '@/components/interaction-lab/motion/interruption-lab'
import { MotionPolicyLab } from '@/components/interaction-lab/motion/motion-policy-lab'
import { PresetLab } from '@/components/interaction-lab/motion/preset-lab'
import { SharedValueLab } from '@/components/interaction-lab/motion/shared-value-lab'
import { SpringLab } from '@/components/interaction-lab/motion/spring-lab'
import { TimingLab } from '@/components/interaction-lab/motion/timing-lab'
import { TimingSpringCompareLab } from '@/components/interaction-lab/motion/timing-spring-compare-lab'
import { Text } from '@ftsukic/tsuki'

export default function MotionLab() {
  return (
    <LabScreen
      title="动效实验室"
      description="通过 v2 动效运行时调节 Reanimated 动画。"
    >
      <LabSection title="动效运行时">
        <Text>下方提供时序、弹簧、衰减、预设、中断、策略和共享值等动效控制。</Text>
      </LabSection>
      <TimingSpringCompareLab />
      <TimingLab />
      <SpringLab />
      <DecayLab />
      <PresetLab />
      <InterruptionLab />
      <MotionPolicyLab />
      <SharedValueLab />
    </LabScreen>
  )
}
