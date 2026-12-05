/**
 * @title Alignment
 * @description Compare centered and left-aligned titles with unequal side content.
 */
import { Button, Navbar } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function Alignments() {
  return (
    <View style={{ gap: 8 }}>
      <Navbar
        title="Centered"
        showBack
        rightContent={<Button variant="link">Long action</Button>}
        align="center"
      />
      <Navbar
        title="Left aligned"
        showBack
        rightContent={<Button variant="link">Long action</Button>}
        align="left"
      />
    </View>
  )
}
