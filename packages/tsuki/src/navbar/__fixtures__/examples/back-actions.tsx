/**
 * @title Back and actions
 * @description Add a labeled back button and a custom action on the right.
 */
import { Button, Navbar } from '@ftsukic/tsuki'

export default function BackActions() {
  return (
    <Navbar
      title="Profile"
      showBack
      backText="Back"
      onBack={() => undefined}
      rightContent={<Button variant="link">Edit</Button>}
    />
  )
}
