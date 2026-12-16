import { LabScreen, LabSection } from '@/components/interaction-lab/common/lab-screen'
import { FeedbackLab } from '@/components/interaction-lab/pressable/feedback-lab'
import { StyleConflictLab } from '@/components/interaction-lab/pressable/style-conflict-lab'
import { Text } from '@ftsukic/tsuki'

export default function PressableLab() {
  return (
    <LabScreen title="按压交互实验室" description="体验 v2 按压交互运行时和原生事件流程。">
      <LabSection title="按压反馈">
        <Text>在此查看反馈模式、按压状态、事件和样式优先级。</Text>
      </LabSection>
      <FeedbackLab />
      <StyleConflictLab />
    </LabScreen>
  )
}
