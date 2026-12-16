import { act, fireEvent, render, screen } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, Text as NativeText } from 'react-native'
import * as Reanimated from 'react-native-reanimated'
import { TabPane, Tabs, TsukiProvider } from '..'

const withTiming = Reanimated.withTiming as jest.Mock

/* eslint-disable testing-library/no-await-sync-events -- fireEvent is wrapped in async act in this suite. */

function withMotion(
  children: ReactNode,
  motion: {
    enabled?: boolean
    reducedMotion?: 'always' | 'never' | 'system'
    durationScale?: number
  },
) {
  return (
    <TsukiProvider scheme="light" theme={{ motion }}>
      {children}
    </TsukiProvider>
  )
}

async function layoutTab(testID: string, x: number, width: number) {
  const tab = screen.getByTestId(testID)
  await act(async () => {
    tab.props.onLayout?.({ nativeEvent: { layout: { x, y: 0, width, height: 48 } } })
  })
}

beforeEach(() => {
  withTiming.mockClear()
  withTiming.mockImplementation((target: number) => target)
})

it('supports uncontrolled TabPane selection and switches the active panel', async () => {
  const onChange = jest.fn()
  await render(
    <Tabs defaultValue="home" onChange={onChange}>
      <TabPane value="home" label="Home">
        <NativeText>Home panel</NativeText>
      </TabPane>
      <TabPane value="settings" label="Settings">
        <NativeText>Settings panel</NativeText>
      </TabPane>
    </Tabs>,
  )

  expect(screen.getByText('Home panel')).toBeOnTheScreen()
  expect(screen.queryByText('Settings panel')).toBeNull()
  await fireEvent.press(screen.getByRole('tab', { name: 'Settings' }))

  expect(onChange).toHaveBeenCalledWith('settings')
  expect(screen.getByText('Settings panel')).toBeOnTheScreen()
  expect(screen.queryByText('Home panel')).toBeNull()
})

it('keeps controlled selection with the parent and reports requested changes', async () => {
  const onChange = jest.fn()
  const tree = (value: string) => (
    <Tabs value={value} onChange={onChange}>
      <TabPane value="home" label="Home">
        <NativeText>Home panel</NativeText>
      </TabPane>
      <TabPane value="settings" label="Settings">
        <NativeText>Settings panel</NativeText>
      </TabPane>
    </Tabs>
  )
  const view = await render(tree('home'))

  await fireEvent.press(screen.getByRole('tab', { name: 'Settings' }))
  expect(onChange).toHaveBeenCalledWith('settings')
  expect(screen.getByText('Home panel')).toBeOnTheScreen()

  await view.rerender(tree('settings'))
  expect(screen.getByText('Settings panel')).toBeOnTheScreen()
})

it('supports item configuration, numeric badges, and dot badges', async () => {
  await render(
    <Tabs
      defaultValue={2}
      items={[
        { value: 1, label: 'Updates', badge: 4, children: <NativeText>Updates panel</NativeText> },
        {
          value: 2,
          label: 'Messages',
          badge: true,
          children: <NativeText>Messages panel</NativeText>,
        },
        {
          value: 3,
          label: 'Mentions',
          badge: <NativeText>new</NativeText>,
          children: <NativeText>Mentions panel</NativeText>,
        },
      ]}
    />,
  )

  expect(screen.getByText('4')).toBeOnTheScreen()
  const dot = screen.getByTestId('tabs-badge-1', { includeHiddenElements: true })
  expect(dot.props).toMatchObject({ testID: 'tabs-badge-1', accessible: false })
  expect(screen.getByText('new')).toBeOnTheScreen()
  expect(screen.getByText('Messages panel')).toBeOnTheScreen()
  await fireEvent.press(screen.getByTestId('tabs-tab-0'))
  expect(screen.getByText('Updates panel')).toBeOnTheScreen()
})

it('applies line, card, and capsule variants', async () => {
  const tree = (type: 'line' | 'card' | 'capsule') => (
    <Tabs type={type} defaultValue="one">
      <TabPane value="one" label="One" />
      <TabPane value="two" label="Two" />
    </Tabs>
  )
  const view = await render(tree('line'))

  expect(screen.getByTestId('tabs-tab-list').props.className).toContain('border-b')
  await layoutTab('tabs-tab-0', 0, 80)
  expect(screen.getByTestId('tabs-indicator')).toBeOnTheScreen()

  await view.rerender(tree('card'))
  expect(screen.getByTestId('tabs-tab-list').props.className).toContain('rounded-md')
  expect(screen.getByTestId('tabs-tab-0').props.className).toContain('bg-tsuki-surface-elevated')
  expect(screen.queryByTestId('tabs-indicator')).toBeNull()

  await view.rerender(tree('capsule'))
  expect(screen.getByTestId('tabs-tab-list').props.className).toContain('rounded-full')
  expect(screen.getByTestId('tabs-tab-0').props.className).toContain('bg-tsuki-surface-elevated')
})

it.each(['card', 'capsule'] as const)(
  'uses the dark active background token and edge highlight for %s tabs',
  async (type) => {
    await render(
      <TsukiProvider scheme="dark">
        <Tabs type={type} defaultValue="one">
          <TabPane value="one" label="One" />
          <TabPane value="two" label="Two" />
        </Tabs>
      </TsukiProvider>,
    )

    const selectedTabStyle = StyleSheet.flatten(screen.getByTestId('tabs-tab-0').props.style)
    const tabListStyle = StyleSheet.flatten(screen.getByTestId('tabs-tab-list').props.style)
    expect(selectedTabStyle).toMatchObject({
      backgroundColor: '#48484D',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: 'rgba(255, 255, 255, 0.12)',
    })
    expect(tabListStyle.backgroundColor).toBe('#2E2E30')
    expect(selectedTabStyle.backgroundColor).not.toBe(tabListStyle.backgroundColor)
  },
)

it('centers the selected tab in a scrollable tab list with motion-aware scrolling', async () => {
  const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo')
  await render(
    withMotion(
      <Tabs scrollable defaultValue="three">
        <TabPane value="one" label="One" />
        <TabPane value="two" label="Two" />
        <TabPane value="three" label="Three" />
      </Tabs>,
      { reducedMotion: 'never' },
    ),
  )

  expect(screen.getByTestId('tabs-scroll').props.horizontal).toBe(true)
  expect(StyleSheet.flatten(screen.getByTestId('tabs-scroll').props.style)).toEqual({
    width: '100%',
  })
  expect(StyleSheet.flatten(screen.getByTestId('tabs-tab-list').props.style)).toMatchObject({
    minHeight: 44,
    width: '100%',
  })
  await layoutTab('tabs-tab-0', 0, 80)
  await layoutTab('tabs-tab-1', 100, 80)
  await layoutTab('tabs-tab-2', 250, 80)
  const scroll = screen.getByTestId('tabs-scroll')
  await act(async () => {
    scroll.props.onLayout?.({ nativeEvent: { layout: { x: 0, y: 0, width: 100, height: 48 } } })
  })
  await act(async () => scroll.props.onContentSizeChange?.(330, 48))
  await fireEvent.press(screen.getByRole('tab', { name: 'Two' }))

  expect(scrollTo).toHaveBeenLastCalledWith({ x: 90, y: 0, animated: true })
})

it('does not render an empty panel for tabs without children', async () => {
  await render(
    <Tabs
      items={[
        { value: 'all', label: 'All' },
        { value: 'people', label: 'People' },
      ]}
    />,
  )

  expect(screen.getByRole('tablist')).toBeOnTheScreen()
  expect(screen.queryByRole('tabpanel')).toBeNull()
})

it('blocks changes for a disabled tab and for a disabled Tabs root', async () => {
  const onChange = jest.fn()
  const tree = (disabled: boolean) => (
    <Tabs defaultValue="ready" onChange={onChange} disabled={disabled}>
      <TabPane value="ready" label="Ready" />
      <TabPane value="locked" label="Locked" disabled={!disabled} />
    </Tabs>
  )
  const view = await render(tree(false))

  expect(screen.getByTestId('tabs-tab-1').props.accessibilityState.disabled).toBe(true)
  await fireEvent.press(screen.getByRole('tab', { name: 'Locked' }))
  expect(onChange).not.toHaveBeenCalled()

  await view.rerender(tree(true))
  expect(screen.getByTestId('tabs-tab-0').props.accessibilityState.disabled).toBe(true)
  await fireEvent.press(screen.getByRole('tab', { name: 'Ready' }))
  expect(onChange).not.toHaveBeenCalled()
})

it('animates the indicator through the shared Motion policy and honors reduced motion', async () => {
  const tree = (motion: { enabled?: boolean; reducedMotion?: 'always' | 'never' | 'system' }) =>
    withMotion(
      <Tabs defaultValue="one">
        <TabPane value="one" label="One" />
        <TabPane value="two" label="Two" />
      </Tabs>,
      motion,
    )

  let view = await render(tree({ enabled: true, reducedMotion: 'never' }))
  await layoutTab('tabs-tab-0', 0, 80)
  await layoutTab('tabs-tab-1', 80, 120)
  expect(withTiming).not.toHaveBeenCalled()
  await fireEvent.press(screen.getByRole('tab', { name: 'Two' }))
  expect(withTiming).toHaveBeenCalledTimes(2)
  await view.unmount()

  withTiming.mockClear()
  view = await render(tree({ enabled: true, reducedMotion: 'always' }))
  await layoutTab('tabs-tab-0', 0, 80)
  await layoutTab('tabs-tab-1', 80, 120)
  await fireEvent.press(screen.getByRole('tab', { name: 'Two' }))
  expect(withTiming).not.toHaveBeenCalled()
  await view.unmount()
})

it('honors semantic classes and inline style precedence', async () => {
  await render(
    <Tabs
      testID="tabs-root"
      defaultValue="one"
      className="p-8"
      classNames={{ root: 'bg-red-50', tab: 'border-red-500' }}
      style={{ padding: 10 }}
      styles={{ root: { padding: 2 }, tab: { minHeight: 32 } }}
      items={[
        {
          value: 'one',
          label: 'One',
          style: { minHeight: 56 },
          styles: { tab: { minHeight: 40 } },
        },
      ]}
    />,
  )

  const root = screen.getByTestId('tabs-root')
  expect(root.props.className).toContain('bg-red-50')
  expect(root.props.className).toContain('p-8')
  expect(StyleSheet.flatten(root.props.style)).toEqual({ padding: 10 })
  expect(StyleSheet.flatten(screen.getByTestId('tabs-tab-0').props.style)).toMatchObject({
    minHeight: 56,
  })
})

it('exposes tablist, tab, and tabpanel accessibility semantics', async () => {
  await render(
    <Tabs defaultValue="one">
      <TabPane value="one" label="First" nativeID="first-tab">
        <NativeText>First panel</NativeText>
      </TabPane>
      <TabPane value="two" label="Second" />
    </Tabs>,
  )

  const tabList = screen.getByRole('tablist')
  const selectedTab = screen.getByRole('tab', { name: 'First' })
  const panel = screen.getByRole('tabpanel')
  expect(tabList.props.accessibilityRole).toBe('tablist')
  expect(selectedTab.props.accessibilityState).toMatchObject({ selected: true, disabled: false })
  expect(panel.props.accessibilityLabelledBy).toBe('first-tab')
})
