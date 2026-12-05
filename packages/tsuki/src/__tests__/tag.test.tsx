import { fireEvent, render, screen, userEvent } from '@testing-library/react-native'
import { StyleSheet, View } from 'react-native'
import { Tag } from '../tag'
import { ConfigProvider, TsukiProvider } from '../theme'

function styleOf(id: string) {
  return StyleSheet.flatten(screen.getByTestId(id).props.style)
}

it('renders solid, soft, and outline variants using each semantic tone', async () => {
  await render(
    <>
      <Tag testID="solid" tone="success">
        Solid
      </Tag>
      <Tag testID="soft" variant="soft" tone="success">
        Soft
      </Tag>
      <Tag testID="outline" variant="outline" tone="danger">
        Outline
      </Tag>
      <Tag testID="neutral" tone="neutral">
        Neutral
      </Tag>
    </>,
  )

  expect(styleOf('solid')).toMatchObject({ backgroundColor: '#00B42A', borderColor: '#00B42A' })
  expect(styleOf('soft')).toMatchObject({ backgroundColor: 'rgba(0, 180, 42, 0.1)' })
  expect(styleOf('outline')).toMatchObject({
    backgroundColor: 'transparent',
    borderColor: '#F53F3F',
  })
  expect(styleOf('neutral')).toMatchObject({ backgroundColor: '#4E5969' })
})

it('maps sizes and shapes to their utility classes', async () => {
  await render(
    <>
      <Tag testID="small-square" size="small" shape="square">
        Small square
      </Tag>
      <Tag testID="medium-fillet" size="medium" shape="fillet">
        Medium fillet
      </Tag>
      <Tag testID="large-round" size="large" shape="round">
        Large round
      </Tag>
    </>,
  )

  expect(screen.getByTestId('small-square').props.className).toContain('min-h-5')
  expect(screen.getByTestId('small-square').props.className).toContain('rounded-none')
  expect(screen.getByTestId('medium-fillet').props.className).toContain('min-h-6')
  expect(screen.getByTestId('medium-fillet').props.className).toContain('rounded-md')
  expect(screen.getByTestId('large-round').props.className).toContain('min-h-7')
  expect(screen.getByTestId('large-round').props.className).toContain('rounded-full')
})

it('closes through the close action without firing the tag press action', async () => {
  const onClose = jest.fn()
  const onPress = jest.fn()
  await render(
    <Tag testID="tag" closable onClose={onClose} onPress={onPress}>
      Removable
    </Tag>,
  )

  fireEvent.press(screen.getByRole('button', { name: 'Remove tag' }))
  expect(onClose).toHaveBeenCalledTimes(1)
  expect(onPress).not.toHaveBeenCalled()
})

it('supports press interaction and blocks both actions when disabled', async () => {
  const onPress = jest.fn()
  const onClose = jest.fn()
  const user = userEvent.setup()
  await render(
    <>
      <Tag testID="active" onPress={onPress}>
        Tap
      </Tag>
      <Tag testID="disabled" disabled closable onPress={onPress} onClose={onClose}>
        Disabled
      </Tag>
    </>,
  )

  await user.press(screen.getByRole('button', { name: 'Tap' }))
  fireEvent.press(screen.getByTestId('disabled'))
  fireEvent.press(screen.getByLabelText('Remove tag'))
  expect(onPress).toHaveBeenCalledTimes(1)
  expect(onClose).not.toHaveBeenCalled()
  expect(screen.getByTestId('disabled').props.accessibilityState).toMatchObject({ disabled: true })
})

it('renders an icon as decorative content and keeps native children support', async () => {
  await render(
    <Tag testID="with-icon" icon={<View testID="tag-icon" />}>
      <View testID="custom-content" />
    </Tag>,
  )

  expect(screen.getByTestId('tag-icon').parent?.props).toMatchObject({
    accessible: false,
    pointerEvents: 'none',
  })
  expect(screen.getByTestId('custom-content')).toBeOnTheScreen()
})

it('applies semantic class slots and gives explicit root style highest priority', async () => {
  await render(
    <Tag
      testID="styled"
      classNames={{ root: 'bg-red-500', content: 'font-bold' }}
      className="bg-blue-500"
      styles={{ root: { opacity: 0.5, backgroundColor: '#00ff00' } }}
      style={{ opacity: 0.8, backgroundColor: '#0000ff' }}
    >
      Styled
    </Tag>,
  )

  const root = screen.getByTestId('styled')
  expect(root.props.className).toContain('bg-blue-500')
  expect(root.props.className).not.toContain('bg-red-500')
  expect(styleOf('styled')).toMatchObject({ opacity: 0.8, backgroundColor: '#0000ff' })
})

it('resolves theme colors through TsukiProvider and nested ConfigProvider scopes', async () => {
  await render(
    <TsukiProvider scheme="dark">
      <Tag testID="dark">Dark</Tag>
      <ConfigProvider theme={{ semantic: { colorSuccess: '#00aa66' } }}>
        <Tag testID="override" tone="success" variant="soft">
          Scoped
        </Tag>
      </ConfigProvider>
    </TsukiProvider>,
  )

  expect(styleOf('dark').backgroundColor).toBe('#3C7EFF')
  expect(styleOf('override').backgroundColor).toBe('rgba(0, 170, 102, 0.18)')
})

it('preserves caller accessibility semantics and sets button semantics for presses', async () => {
  await render(
    <>
      <Tag testID="interactive" onPress={() => undefined}>
        Open
      </Tag>
      <Tag testID="custom" accessibilityRole="text" accessibilityLabel="status label" disabled>
        Ready
      </Tag>
    </>,
  )

  expect(screen.getByRole('button', { name: 'Open' })).toBeOnTheScreen()
  expect(screen.getByRole('text', { name: 'status label' }).props.accessibilityState).toMatchObject(
    {
      disabled: true,
    },
  )
})
