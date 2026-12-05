/**
 * @title ScrollView and arrow options
 * @description Demonstrates FloatingScrollView (UI-thread follow) and dismiss scroll behaviors, auto placement, and configurable arrow visibility.
 */
import { Button, FloatingScrollView, Popover, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function PopoverScrolling() {
  return (
    <FloatingScrollView nestedScrollEnabled style={{ maxHeight: 240 }}>
      <View style={{ gap: 28, padding: 16 }}>
        {Array.from({ length: 5 }, (_, index) => (
          <Text key={index}>Scroll to move anchor ({index + 1})</Text>
        ))}
        <Popover
          asChild
          closeOnPressOutside={false}
          content="Follows its trigger smoothly while scrolling."
          placement="auto"
          scrollBehavior="follow"
        >
          <Button variant="outlined">Tap, then scroll (follow · auto)</Button>
        </Popover>
        <Popover
          asChild
          closeOnPressOutside={false}
          content="Closes automatically when scrolling starts."
          placement="bottom"
          scrollBehavior="dismiss"
        >
          <Button variant="outlined">Tap, then scroll (dismiss)</Button>
        </Popover>
        <Popover asChild arrow={false} content="Popover with arrow disabled." placement="bottom">
          <Button variant="outlined">Tap for Popover without arrow</Button>
        </Popover>
        {Array.from({ length: 5 }, (_, index) => (
          <Text key={index}>Scrollable content ({index + 6})</Text>
        ))}
      </View>
    </FloatingScrollView>
  )
}
