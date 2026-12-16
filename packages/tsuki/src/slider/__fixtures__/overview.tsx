import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import Custom from './examples/custom'
import States from './examples/states'
import StepMarks from './examples/step-marks'

export default function SliderOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <StepMarks />
      <States />
      <Custom />
    </ScrollView>
  )
}
