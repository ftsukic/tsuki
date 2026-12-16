import { useState } from 'react'
import { ChoiceControl } from '@/components/interaction-lab/common/choice-control'
import { LabScreen } from '@/components/interaction-lab/common/lab-screen'
import { OverlayBackLab } from '@/components/interaction-lab/overlay/overlay-back-lab'
import { OverlayAccessibilityLab } from '@/components/interaction-lab/overlay/overlay-accessibility-lab'
import { OverlayDeclarativeLab } from '@/components/interaction-lab/overlay/overlay-declarative-lab'
import { OverlayImperativeLab } from '@/components/interaction-lab/overlay/overlay-imperative-lab'
import { OverlayStackLab } from '@/components/interaction-lab/overlay/overlay-stack-lab'
import { OverlayThemeLab } from '@/components/interaction-lab/overlay/overlay-theme-lab'
import { OverlayTouchLab } from '@/components/interaction-lab/overlay/overlay-touch-lab'
import { OverlayTransitionLab } from '@/components/interaction-lab/overlay/overlay-transition-lab'

const LABS = [
  { label: '堆叠', value: 'stack' },
  { label: '返回键', value: 'back' },
  { label: '主题', value: 'theme' },
  { label: '触摸', value: 'touch' },
  { label: '过渡动画', value: 'transitions' },
  { label: '无障碍', value: 'accessibility' },
  { label: '声明式', value: 'declarative' },
  { label: '命令式', value: 'imperative' },
] as const

export default function OverlayLab() {
  const [activeLab, setActiveLab] = useState<(typeof LABS)[number]['value']>('stack')

  return (
    <LabScreen title="浮层运行时" description="由应用根节点的浮层注册表和视图宿主实时渲染条目。">
      <ChoiceControl
        label="浮层实验室"
        options={LABS}
        onChange={setActiveLab}
        testID="overlay-lab"
        value={activeLab}
      />
      {activeLab === 'stack' ? <OverlayStackLab /> : null}
      {activeLab === 'back' ? <OverlayBackLab /> : null}
      {activeLab === 'theme' ? <OverlayThemeLab /> : null}
      {activeLab === 'touch' ? <OverlayTouchLab /> : null}
      {activeLab === 'transitions' ? <OverlayTransitionLab /> : null}
      {activeLab === 'accessibility' ? <OverlayAccessibilityLab /> : null}
      {activeLab === 'declarative' ? <OverlayDeclarativeLab /> : null}
      {activeLab === 'imperative' ? <OverlayImperativeLab /> : null}
    </LabScreen>
  )
}
