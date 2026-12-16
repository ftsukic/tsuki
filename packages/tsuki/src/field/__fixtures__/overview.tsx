import { ScrollView } from 'react-native'
import Basic from './examples/basic'
import CustomControl from './examples/custom-control'
import Layout from './examples/layout'
import PickerExample from './examples/picker'
import Validation from './examples/validation'

export default function FieldOverview() {
  return (
    <ScrollView contentContainerStyle={{ gap: 24, padding: 16 }}>
      <Basic />
      <PickerExample />
      <Validation />
      <Layout />
      <CustomControl />
    </ScrollView>
  )
}
