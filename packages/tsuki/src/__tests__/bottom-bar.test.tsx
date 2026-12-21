/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { useState, createRef } from 'react'
import type { ComponentRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'
import type { Pressable } from 'react-native'
import { StyleSheet, Text as NativeText, View } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import {
  BottomBar,
  BottomBarItem,
  ConfigProvider,
  TsukiProvider,
  serializeTheme,
  useTsukiTheme,
} from '..'

interface RenderedNode {
  type?: unknown
  props?: Record<string, unknown>
  children?: unknown[]
}

function collectRenderedNodes(root: unknown): RenderedNode[] {
  if (typeof root !== 'object' || root === null) return []
  const node = root as RenderedNode
  return [node, ...(node.children ?? []).flatMap(collectRenderedNodes)]
}

function flatten(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
}

function findNodeByTestId(root: unknown, testID: string): RenderedNode | undefined {
  return collectRenderedNodes(root).find((node) => node.props?.testID === testID)
}

function descendantsOf(node: RenderedNode | undefined): RenderedNode[] {
  if (!node) return []
  return [node, ...(node.children ?? []).flatMap(collectRenderedNodes)]
}

describe('BottomBar', () => {
  it('applies safe area bottom inset, bordered hairline, background colors, and content layout', async () => {
    const view = await render(
      <SafeAreaInsetsContext.Provider value={{ top: 44, bottom: 34, left: 0, right: 0 }}>
        <TsukiProvider scheme="light">
          <BottomBar testID="bar">
            <NativeText>Actions</NativeText>
          </BottomBar>
        </TsukiProvider>
      </SafeAreaInsetsContext.Provider>,
    )
    const root = screen.getByTestId('bar')
    expect(flatten(root.props.style)).toMatchObject({
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      paddingBottom: 34,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: '#E5E6EB',
      backgroundColor: '#ffffff',
    })
    expect(flatten(screen.getByTestId('bar-content').props.style)).toMatchObject({
      minHeight: 56,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
    })

    await view.rerender(
      <TsukiProvider scheme="light">
        <BottomBar
          testID="bar"
          safeAreaInsetBottom={false}
          bordered={false}
          backgroundColor="#123456"
        >
          <NativeText>Custom</NativeText>
        </BottomBar>
      </TsukiProvider>,
    )
    expect(flatten(screen.getByTestId('bar').props.style)).toMatchObject({
      paddingBottom: 0,
      borderTopWidth: 0,
      backgroundColor: '#123456',
    })

    await view.rerender(
      <TsukiProvider scheme="dark">
        <BottomBar testID="bar">
          <NativeText>Dark</NativeText>
        </BottomBar>
      </TsukiProvider>,
    )
    expect(flatten(screen.getByTestId('bar').props.style)).toMatchObject({
      backgroundColor: '#2E2E30',
      borderTopColor: '#3A3A3C',
    })
  })

  it('renders arbitrary action children safely, forwards ref and ViewProps, and applies style precedence', async () => {
    const ref = createRef<ComponentRef<typeof View>>()
    const onLayout = jest.fn()
    const view = await render(
      <BottomBar
        ref={ref}
        testID="bar"
        onLayout={onLayout}
        className="mx-2"
        classNames={{ root: 'p-2', content: 'gap-4' }}
        styles={{ root: { margin: 4 }, content: { paddingLeft: 3 } }}
        style={{ margin: 8 }}
      >
        {['Selected ', 3]}
      </BottomBar>,
    )
    const root = screen.getByTestId('bar')
    expect(root.props.onLayout).toBe(onLayout)
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('p-2')
    expect(flatten(root.props.style)).toMatchObject({ margin: 8, backgroundColor: '#ffffff' })
    expect(ref.current).not.toBeNull()
    expect(screen.getByText('Selected 3')).toBeOnTheScreen()
    const content = screen.getByTestId('bar-content')
    expect(content.props.className).toContain('gap-4')
    expect(flatten(content.props.style)).toMatchObject({
      paddingLeft: 3,
      minHeight: 56,
    })

    await view.rerender(
      <BottomBar testID="bar">
        <View testID="custom-actions">
          <NativeText>Selected 3 people</NativeText>
        </View>
      </BottomBar>,
    )
    expect(screen.getByTestId('custom-actions')).toBeTruthy()
  })

  it('exports static BottomBar.Item and supports active switching, icon/label color, and refs', async () => {
    expect(BottomBar.Item).toBe(BottomBarItem)
    const ref = createRef<ComponentRef<typeof Pressable>>()
    const onPress = jest.fn()
    function Navigation() {
      const [active, setActive] = useState('home')
      return (
        <TsukiProvider scheme="light">
          <BottomBar>
            <BottomBar.Item
              ref={ref}
              testID="home"
              icon="⌂"
              activeIcon="⌂!"
              label="Home"
              active={active === 'home'}
              onPress={() => {
                onPress('home')
                setActive('home')
              }}
            />
            <BottomBar.Item
              testID="search"
              icon="⌕"
              label="Search"
              active={active === 'search'}
              onPress={() => {
                onPress('search')
                setActive('search')
              }}
            />
          </BottomBar>
        </TsukiProvider>
      )
    }
    await render(<Navigation />)

    const home = screen.getByRole('tab', { name: 'Home' })
    const search = screen.getByRole('tab', { name: 'Search' })
    expect(home.props.accessibilityState).toMatchObject({ selected: true, disabled: false })
    expect(search.props.accessibilityState).toMatchObject({ selected: false, disabled: false })
    expect(screen.getByText('⌂!')).toBeOnTheScreen()
    expect(flatten(screen.getByText('Home').props.style).color).toBe('#165DFF')
    expect(flatten(screen.getByText('Search').props.style).color).toBe('#4E5969')
    expect(ref.current).not.toBeNull()

    await fireEvent.press(search)
    expect(onPress).toHaveBeenCalledWith('search')
    expect(screen.getByRole('tab', { name: 'Search' }).props.accessibilityState.selected).toBe(true)
    expect(flatten(screen.getByText('Search').props.style).color).toBe('#165DFF')
    expect(screen.getByText('⌕')).toBeOnTheScreen()

    await render(
      <BottomBarItem
        active
        icon="★"
        label="Custom"
        activeColor="#722ED1"
        inactiveColor="#86909C"
        accessibilityRole="button"
      />,
    )
    expect(flatten(screen.getByText('Custom').props.style).color).toBe('#722ED1')
    expect(flatten(screen.getByText('★').props.style).color).toBe('#722ED1')
    expect(screen.getByRole('button', { name: 'Custom' }).props.accessibilityRole).toBe('button')
  })

  it('renders dot, numeric, 99+, custom max, string, and hidden badges correctly', async () => {
    const view = await render(
      <TsukiProvider scheme="light">
        <BottomBar>
          <BottomBar.Item testID="dot" icon="◉" label="Dot" badge />
          <BottomBar.Item testID="five" icon="★" label="Five" badge={5} />
          <BottomBar.Item testID="huge" icon="H" label="Huge" badge={120} />
          <BottomBar.Item testID="max" icon="M" label="Max" badge={12} badgeMax={9} />
          <BottomBar.Item testID="zero" icon="○" label="Zero" badge={0} />
          <BottomBar.Item testID="neg" icon="−" label="Neg" badge={-2} />
          <BottomBar.Item testID="nan" icon="∅" label="Invalid" badge={Number.NaN} />
          <BottomBar.Item testID="text" icon="T" label="Text" badge="NEW" />
          <BottomBar.Item testID="empty" icon="E" label="Empty" badge="" />
          <BottomBar.Item testID="false" icon="F" label="False" badge={false} />
          <BottomBar.Item
            testID="styled-badge"
            icon="S"
            label="Styled"
            badge={8}
            styles={{ badge: { backgroundColor: '#722ED1' } }}
          />
        </BottomBar>
      </TsukiProvider>,
    )

    const json = view.toJSON()
    const dotNodes = descendantsOf(findNodeByTestId(json, 'dot'))
    expect(
      dotNodes.some((node) => {
        const style = flatten(node.props?.style)
        return (
          style.backgroundColor === '#F53F3F' &&
          style.width === 8 &&
          style.height === 8 &&
          style.borderRadius === 4
        )
      }),
    ).toBe(true)
    expect(screen.getByText('5')).toBeOnTheScreen()
    expect(screen.getByText('99+')).toBeOnTheScreen()
    expect(screen.getByText('9+')).toBeOnTheScreen()
    expect(screen.getByText('NEW')).toBeOnTheScreen()
    expect(screen.queryByText('0')).toBeNull()
    expect(screen.queryByText('-2')).toBeNull()
    expect(screen.queryByText('NaN')).toBeNull()
    expect(flatten(screen.getByText('5').props.style).color).toBe('#ffffff')
    expect(flatten(screen.getByText('5').parent?.props.style)).toMatchObject({
      backgroundColor: '#F53F3F',
      minWidth: 16,
      height: 16,
      borderRadius: 8,
    })
    const styledNodes = descendantsOf(findNodeByTestId(json, 'styled-badge'))
    expect(
      styledNodes.some((node) => flatten(node.props?.style).backgroundColor === '#722ED1'),
    ).toBe(true)
    expect(screen.queryByText('', { exact: true })).toBeNull()
  })

  it('supports disabled state, press/long-press, and accessibility overrides', async () => {
    const onPress = jest.fn()
    const onLongPress = jest.fn()
    const view = await render(
      <BottomBarItem
        testID="item"
        label="Profile"
        icon="◎"
        badge={3}
        onPress={onPress}
        onLongPress={onLongPress}
      />,
    )
    const item = screen.getByTestId('item')
    expect(item.props.accessibilityRole).toBe('tab')
    expect(item.props.accessibilityState).toMatchObject({ selected: false, disabled: false })
    expect(item.props.accessibilityLabel).toBe('Profile')
    await fireEvent.press(item)
    await fireEvent(item, 'longPress')
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onLongPress).toHaveBeenCalledTimes(1)

    await view.rerender(
      <BottomBarItem
        testID="item"
        label="Profile"
        icon="◎"
        disabled
        accessibilityLabel="Custom profile tab"
        accessibilityRole="button"
        onPress={onPress}
        onLongPress={onLongPress}
      />,
    )
    const disabled = screen.getByTestId('item')
    expect(disabled.props.accessibilityRole).toBe('button')
    expect(disabled.props.accessibilityLabel).toBe('Custom profile tab')
    expect(disabled.props.accessibilityState).toMatchObject({ selected: false, disabled: true })
    expect(flatten(disabled.props.style).opacity).toBe(0.4)
    await fireEvent.press(disabled)
    await fireEvent(disabled, 'longPress')
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onLongPress).toHaveBeenCalledTimes(1)
  })

  it('applies theme tokens, font scaling, font family, serialization, and token overrides', async () => {
    let resolved: ReturnType<typeof useTsukiTheme> | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    await render(
      <TsukiProvider
        scheme="dark"
        theme={{
          typography: { fontScale: 1.5, fontFamily: 'Example Sans' },
        }}
      >
        <ConfigProvider
          theme={{ components: { BottomBar: { height: 64, paddingHorizontal: 16 } } }}
        >
          <Probe />
          <BottomBar testID="bar">
            <BottomBar.Item testID="item" icon="⌂" label="Themed" active />
          </BottomBar>
        </ConfigProvider>
      </TsukiProvider>,
    )
    expect(resolved?.components.BottomBar).toMatchObject({
      height: 64,
      paddingHorizontal: 16,
      labelFontSize: 11,
      labelLineHeight: 14,
      iconSize: 22,
    })
    expect(serializeTheme(resolved!)).toMatchObject({
      '--tsuki-bottombar-height': '64px',
      '--tsuki-bottombar-padding-horizontal': '16px',
      '--tsuki-bottombar-label-font-size': '11px',
      '--tsuki-bottombar-label-line-height': '14px',
      '--tsuki-bottombar-icon-size': '22px',
    })
    expect(flatten(screen.getByTestId('bar-content').props.style)).toMatchObject({
      minHeight: 64,
      paddingHorizontal: 16,
    })
    expect(flatten(screen.getByTestId('item').props.style).minHeight).toBe(64)
    expect(flatten(screen.getByText('Themed').props.style)).toMatchObject({
      fontSize: 11,
      lineHeight: 14,
      fontFamily: 'Example Sans',
      color: '#3C7EFF',
    })
    expect(screen.getByText('Themed').props.maxFontSizeMultiplier).toBe(1.2)
    expect(screen.getByText('Themed').props.numberOfLines).toBe(1)
    expect(flatten(screen.getByText('⌂').props.style)).toMatchObject({
      fontSize: 22,
      lineHeight: 22,
      color: '#3C7EFF',
    })
  })
})
