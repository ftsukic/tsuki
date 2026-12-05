import { render, screen, userEvent } from '@testing-library/react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { StyleSheet, Text, View } from 'react-native'
import { ConfigProvider, Navbar, TsukiProvider, useTsukiTheme } from '..'

function styleOf(id: string) {
  return StyleSheet.flatten(screen.getByTestId(id).props.style)
}

function NavbarThemeProbe() {
  const theme = useTsukiTheme()
  return (
    <View
      testID="navbar-theme-probe"
      accessibilityLabel={`${theme.components.Navbar.height}:${theme.components.Navbar.iconSize}:${theme.semantic.colorPrimary}`}
    />
  )
}

it('renders string titles and ReactNode subtitles with header semantics', async () => {
  await render(
    <Navbar
      testID="navbar"
      title="Settings"
      subtitle={<Text testID="custom-subtitle">Account details</Text>}
      accessibilityLabel="Settings navigation"
    />,
  )

  expect(screen.getByTestId('navbar').props).toMatchObject({
    accessibilityLabel: 'Settings navigation',
    accessibilityRole: 'header',
  })
  expect(screen.getByTestId('navbar-title-text').props).toMatchObject({
    numberOfLines: 1,
    ellipsizeMode: 'tail',
  })
  expect(screen.getByText('Settings')).toBeTruthy()
  expect(screen.getByTestId('custom-subtitle')).toBeTruthy()
})

it('renders an accessible back action, invokes onBack, and uses backText as its label', async () => {
  const onBack = jest.fn()
  const user = userEvent.setup()
  const view = await render(
    <Navbar testID="navbar" title="Details" showBack backText="Return" onBack={onBack} />,
  )

  expect(screen.getByRole('button', { name: 'Return' })).toBeTruthy()
  expect(screen.getByTestId('navbar-back-icon')).toBeTruthy()
  await user.press(screen.getByTestId('navbar-back'))
  expect(onBack).toHaveBeenCalledTimes(1)

  await view.rerender(<Navbar testID="navbar" title="Details" showBack />)
  expect(screen.getByRole('button', { name: 'Go back' })).toBeTruthy()
  expect(screen.queryByTestId('navbar-back-text')).toBeNull()
})

it('renders custom left and right slots and lets leftContent replace the built-in back button', async () => {
  await render(
    <Navbar
      testID="navbar"
      showBack
      leftContent={<Text testID="custom-left">Close</Text>}
      rightContent={<Text testID="custom-right">Edit</Text>}
    />,
  )

  expect(screen.getByTestId('custom-left')).toBeTruthy()
  expect(screen.getByTestId('custom-right')).toBeTruthy()
  expect(screen.queryByTestId('navbar-back')).toBeNull()
})

it('shows the bottom separator by default and removes it when border is false', async () => {
  const view = await render(<Navbar testID="navbar" title="Page" />)
  expect(screen.getByTestId('navbar-divider').props).toMatchObject({
    accessible: false,
    pointerEvents: 'none',
  })

  await view.rerender(<Navbar testID="navbar" title="Page" border={false} />)
  expect(screen.queryByTestId('navbar-divider')).toBeNull()
})

it('applies the safe-area inset when available and safely falls back without it', async () => {
  await render(
    <SafeAreaInsetsContext.Provider value={{ top: 32, bottom: 0, left: 0, right: 0 }}>
      <Navbar testID="inset-navbar" safeAreaInsetTop title="Safe" />
      <Navbar testID="plain-navbar" title="Plain" />
    </SafeAreaInsetsContext.Provider>,
  )

  expect(styleOf('inset-navbar')).toMatchObject({ paddingTop: 32 })
  expect(styleOf('plain-navbar')).not.toHaveProperty('paddingTop')

  await render(<Navbar testID="without-provider" safeAreaInsetTop title="Fallback" />)
  expect(styleOf('without-provider')).not.toHaveProperty('paddingTop')
})

it('supports transparent backgrounds and both title alignments', async () => {
  await render(
    <>
      <Navbar
        testID="centered"
        title="Centered"
        showBack
        rightContent="A wider action"
        transparent
      />
      <Navbar testID="left-aligned" title="Left" align="left" />
    </>,
  )

  expect(screen.getByTestId('centered').props.className).toContain('bg-transparent')
  expect(screen.getByTestId('centered-title').props.className).toContain('absolute')
  expect(screen.getByTestId('centered-title').props.className).toContain('items-center')
  expect(screen.getByTestId('centered-title').props.className).toContain('left-[20%]')
  expect(screen.getByTestId('centered-title').props.className).toContain('right-[20%]')
  expect(screen.getByTestId('left-aligned-title').props.className).toContain('flex-1')
  expect(screen.getByTestId('left-aligned-title').props.className).toContain('items-start')
})

it('applies semantic class overrides and gives style precedence to style over styles.root', async () => {
  await render(
    <Navbar
      testID="navbar"
      title="Styled"
      classNames={{ root: 'bg-red-500', titleText: 'text-violet-600' }}
      className="bg-blue-500"
      styles={{ root: { backgroundColor: '#ff0000', padding: 8 }, titleText: { fontSize: 22 } }}
      style={{ backgroundColor: '#0000ff' }}
    />,
  )

  const root = screen.getByTestId('navbar')
  expect(root.props.className).toContain('bg-blue-500')
  expect(root.props.className).not.toContain('bg-red-500')
  expect(StyleSheet.flatten(root.props.style)).toMatchObject({
    backgroundColor: '#0000ff',
    padding: 8,
  })
  expect(StyleSheet.flatten(screen.getByTestId('navbar-title-text').props.style)).toMatchObject({
    fontSize: 22,
  })
  expect(screen.getByTestId('navbar-title-text').props.className).toContain('text-violet-600')
})

it('resolves component tokens and semantic colors through ConfigProvider and TsukiProvider', async () => {
  await render(
    <TsukiProvider scheme="dark">
      <ConfigProvider
        theme={{
          semantic: { colorPrimary: '#7c3aed' },
          components: { Navbar: { height: 52, iconSize: 20 } },
        }}
      >
        <Navbar testID="themed-navbar" showBack />
        <NavbarThemeProbe />
      </ConfigProvider>
    </TsukiProvider>,
  )

  expect(screen.getByTestId('themed-navbar-bar').props.className).toContain('h-tsuki-navbar')
  expect(screen.getByTestId('navbar-theme-probe').props.accessibilityLabel).toBe('52:20:#7c3aed')
})
