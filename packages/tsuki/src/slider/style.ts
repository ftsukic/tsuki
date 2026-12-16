export const SLIDER_CLASS_NAMES = {
  root: 'justify-center',
  rail: 'absolute overflow-hidden',
  track: 'absolute',
  thumb: 'items-center justify-center overflow-hidden',
  mark: 'absolute',
  markLabel: 'absolute items-center',
} as const

export const SLIDER_JUMP_DURATION = 160
export const SLIDER_MARK_LABEL_GAP = 8

export function sliderEase(value: number) {
  'worklet'
  return 1 - (1 - value) ** 3
}
