import { fireEvent, render, screen } from '@testing-library/react-native'
import { Breadcrumb, TsukiProvider } from '..'

describe('Breadcrumb', () => {
  it('renders the current level with themed label styles and scrolls to the end', async () => {
    await render(
      <TsukiProvider scheme="dark">
        <Breadcrumb
          testID="path"
          items={[{ title: '组织架构' }, { title: '信息部' }]}
          maxItemWidth={120}
        />
      </TsukiProvider>,
    )

    expect(screen.getByText('组织架构').props.className).toContain('text-tsuki-muted')
    expect(screen.getByText('信息部').props.className).toContain('text-tsuki-foreground')
    expect(screen.getByText('信息部').props.numberOfLines).toBe(1)
    expect(screen.getByTestId('path').props.horizontal).toBe(true)
    expect(screen.getByTestId('path').props.onContentSizeChange).toBeInstanceOf(Function)
  })

  it('calls item and component handlers and prevents disabled item presses', async () => {
    const itemPress = jest.fn()
    const onItemPress = jest.fn()
    await render(
      <Breadcrumb
        items={[
          { title: '组织架构', onPress: itemPress },
          { title: '受限部门', disabled: true },
          { title: '信息部' },
        ]}
        onItemPress={onItemPress}
      />,
    )

    fireEvent.press(screen.getByRole('button', { name: '组织架构' }))
    expect(itemPress).toHaveBeenCalledTimes(1)
    expect(onItemPress).toHaveBeenCalledWith(expect.objectContaining({ title: '组织架构' }), 0)
    expect(screen.getByRole('button', { name: '受限部门' }).props.accessibilityState.disabled).toBe(
      true,
    )
    expect(screen.getAllByRole('button')).toHaveLength(3)
  })

  it('supports a custom separator and non-scrollable layout', async () => {
    await render(
      <Breadcrumb
        testID="static-path"
        scrollable={false}
        separator="/"
        items={[{ title: 'Root' }, { title: 'Leaf' }]}
      />,
    )

    expect(screen.getByText('/')).toBeTruthy()
    expect(screen.getByTestId('static-path').props.horizontal).toBeUndefined()
  })
})
