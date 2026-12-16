import { createRef } from 'react'
import type { ComponentRef } from 'react'
import type { View } from 'react-native'
import { StyleSheet, Text } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import * as Reanimated from 'react-native-reanimated'
import { ConfigProvider, NoticeBar, serializeTheme, TsukiProvider, useTsukiTheme } from '..'

interface TestNode {
  props?: Record<string, unknown>
  children?: unknown[]
  parent?: TestNode | null
}

function flatten(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
}

async function press(target: Parameters<typeof fireEvent.press>[0]) {
  // RNTL v14 returns a Promise here; await it so event-driven state has committed before assertions.
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.press(target)
}

function findLayoutNode(root: unknown, index = 0): TestNode {
  const pending: TestNode[] = [root as TestNode]
  let matchIndex = 0
  while (pending.length > 0) {
    const candidate = pending.shift() as TestNode
    const style = flatten(candidate.props?.style)
    if (typeof candidate.props?.onLayout === 'function' && style?.position === 'relative') {
      if (matchIndex === index) return candidate
      matchIndex += 1
    }
    pending.push(
      ...(candidate.children ?? []).filter(
        (child): child is TestNode => typeof child === 'object' && child !== null,
      ),
    )
  }
  throw new Error(`NoticeBar layout node ${index} was not rendered`)
}

async function layout(node: unknown, width: number) {
  const layoutNode = node as TestNode
  await act(async () => {
    ;(layoutNode.props?.onLayout as ((event: unknown) => void) | undefined)?.({
      nativeEvent: { layout: { width } },
    })
  })
}

async function contentSizeChange(node: unknown, width: number) {
  const scrollNode = node as TestNode
  await act(async () => {
    ;(
      scrollNode.props?.onContentSizeChange as
        ((nextWidth: number, height: number) => void) | undefined
    )?.(width, 20)
  })
}

const withTiming = Reanimated.withTiming as jest.Mock

afterEach(() => {
  jest.restoreAllMocks()
})

describe('NoticeBar', () => {
  it('renders default warning tone and safe text content, preferring children over text', async () => {
    const view = await render(<NoticeBar testID="notice" text="Notice text" />)
    const root = screen.getByTestId('notice')
    expect(flatten(root.props.style)).toMatchObject({
      minHeight: 40,
      paddingHorizontal: 16,
      paddingVertical: 8,
      backgroundColor: '#FFF7E8',
    })
    expect(flatten(screen.getByText('Notice text').props.style)).toMatchObject({
      color: '#FF7D00',
      fontSize: 14,
      lineHeight: 20,
    })
    expect(screen.getByRole('alert').props.accessibilityLiveRegion).toBe('polite')

    await view.rerender(<NoticeBar text="Ignored">{['A', 2]}</NoticeBar>)
    expect(screen.queryByText('Ignored')).toBeNull()
    expect(screen.getByText('A2')).toBeOnTheScreen()

    await view.rerender(<NoticeBar text="Ignored">{['A', 2, <Text key="tail">!</Text>]}</NoticeBar>)
    expect(screen.getByText('A')).toBeOnTheScreen()
    expect(screen.getByText('2')).toBeOnTheScreen()
    expect(screen.getByText('!')).toBeOnTheScreen()
  })

  it('supports light and dark tone palettes plus explicit color overrides', async () => {
    const tones = [
      ['warning', '#FFF7E8', '#FF7D00'],
      ['danger', '#FFE7E6', '#F53F3F'],
      ['info', '#E8F3FF', '#165DFF'],
      ['success', '#E8FFEA', '#00B42A'],
    ] as const
    for (const [tone, background, foreground] of tones) {
      const view = await render(<NoticeBar testID="tone" tone={tone} text={`${tone} text`} />)
      expect(StyleSheet.flatten(screen.getByTestId('tone').props.style).backgroundColor).toBe(
        background,
      )
      expect(StyleSheet.flatten(screen.getByText(`${tone} text`).props.style).color).toBe(
        foreground,
      )
      await view.unmount()
    }

    const view = await render(
      <ConfigProvider theme={{ semantic: { colorDanger: '#B30000' } }}>
        <NoticeBar
          testID="override"
          tone="danger"
          color="#111111"
          backgroundColor="#EEEEEE"
          text="Override colors"
        />
      </ConfigProvider>,
    )
    expect(StyleSheet.flatten(screen.getByTestId('override').props.style).backgroundColor).toBe(
      '#EEEEEE',
    )
    expect(StyleSheet.flatten(screen.getByText('Override colors').props.style).color).toBe(
      '#111111',
    )

    await view.rerender(
      <TsukiProvider scheme="dark">
        <ConfigProvider theme={{ semantic: { colorDanger: '#B30000' } }}>
          <NoticeBar testID="override" tone="danger" text="Dark danger" />
        </ConfigProvider>
      </TsukiProvider>,
    )
    const darkRoot = screen.getByTestId('override')
    expect(StyleSheet.flatten(darkRoot.props.style).backgroundColor).toBe('#3B2020')
    expect(StyleSheet.flatten(screen.getByText('Dark danger').props.style).color).toBe('#B30000')
  })

  it('supports uncontrolled closing, controlled visibility, callbacks, and close labels', async () => {
    const onClose = jest.fn()
    const onVisibleChange = jest.fn()
    const view = await render(
      <NoticeBar
        text="Closable notice"
        closable
        onClose={onClose}
        onVisibleChange={onVisibleChange}
      />,
    )
    expect(screen.getByRole('alert')).toBeOnTheScreen()
    await press(screen.getByLabelText('关闭'))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onVisibleChange).toHaveBeenCalledWith(false)
    expect(screen.queryByText('Closable notice')).toBeNull()

    await view.unmount()
    const { rerender: rerenderControlled, unmount: unmountControlled } = await render(
      <NoticeBar
        text="Controlled notice"
        visible
        onClose={onClose}
        onVisibleChange={onVisibleChange}
      />,
    )
    expect(screen.getByLabelText('关闭')).toBeOnTheScreen()
    await press(screen.getByLabelText('关闭'))
    expect(screen.getByText('Controlled notice')).toBeOnTheScreen()
    expect(onVisibleChange).toHaveBeenLastCalledWith(false)

    await rerenderControlled(
      <NoticeBar
        text="Controlled notice"
        visible={false}
        onClose={onClose}
        onVisibleChange={onVisibleChange}
      />,
    )
    expect(screen.queryByText('Controlled notice')).toBeNull()
    await unmountControlled()

    await render(
      <NoticeBar text="Default close notice" onClose={onClose} closeAccessibilityLabel="Dismiss" />,
    )
    expect(screen.getByLabelText('Dismiss')).toBeOnTheScreen()
    await render(<NoticeBar defaultVisible={false} text="Initially hidden" />)
    expect(screen.queryByText('Initially hidden')).toBeNull()
  })

  it('supports clickable bars, disabled state, and independent close actions', async () => {
    const onPress = jest.fn()
    const onClose = jest.fn()
    const view = await render(
      <NoticeBar text="Clickable notice" onPress={onPress} onClose={onClose} closable />,
    )
    const action = screen.getByRole('button', { name: 'Clickable notice' })
    expect(action.props.accessibilityLiveRegion).toBe('polite')
    await press(action)
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(screen.getAllByRole('button')).toHaveLength(2)

    await view.rerender(
      <NoticeBar text="Clickable notice" onPress={onPress} onClose={onClose} closable disabled />,
    )
    const disabledAction = screen.getByRole('button', { name: 'Clickable notice' })
    expect(disabledAction.props.accessibilityState).toMatchObject({ disabled: true })
    await press(disabledAction)
    await press(screen.getByLabelText('关闭'))
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByText('Clickable notice')).toBeOnTheScreen()
  })

  it('renders left and right icons and applies semantic slot styles and root precedence', async () => {
    const ref = createRef<ComponentRef<typeof View>>()
    const view = await render(
      <NoticeBar
        ref={ref}
        testID="notice"
        text="Styled notice"
        className="mx-2"
        classNames={{
          root: 'p-2',
          body: 'gap-1',
          content: 'px-1',
          text: 'font-semibold',
          leftIcon: 'mr-1',
          rightIcon: 'ml-1',
          closeAction: 'ml-1',
        }}
        styles={{
          root: { margin: 4 },
          body: { paddingLeft: 3 },
          content: { paddingRight: 4 },
          text: { color: 'purple', fontSize: 22 },
          leftIcon: { marginRight: 5 },
          rightIcon: { marginLeft: 6 },
          closeAction: { marginLeft: 7 },
        }}
        style={{ margin: 8 }}
        leftIcon={<Text>L</Text>}
        rightIcon={<Text>R</Text>}
        closable
      />,
    )
    const root = screen.getByTestId('notice')
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('p-2')
    expect(flatten(root.props.style)).toMatchObject({
      margin: 8,
      backgroundColor: '#FFF7E8',
    })
    expect(ref.current).not.toBeNull()
    expect(flatten(screen.getByText('Styled notice').props.style)).toMatchObject({
      color: 'purple',
      fontSize: 22,
    })
    expect(flatten(screen.getByText('L').parent?.props.style)).toMatchObject({
      marginRight: 5,
    })
    expect(flatten(screen.getByText('R').parent?.props.style)).toMatchObject({
      marginLeft: 6,
    })
    expect(flatten(screen.getByLabelText('关闭').props.style)).toMatchObject({ marginLeft: 7 })
    await view.unmount()
  })

  it('supports marquee timing, auto overflow scrolling, speed, delay, and reduced motion fallback', async () => {
    withTiming.mockClear()
    const delaySpy = jest.spyOn(Reanimated, 'withDelay')
    await render(<NoticeBar delay={500} speed={100} scrollable text="Long notice" />)
    const alert = screen.getByRole('alert')
    await layout(findLayoutNode(alert, 0), 50)
    await layout(findLayoutNode(alert, 1), 100)
    expect(delaySpy).toHaveBeenCalledWith(500, expect.anything())
    expect(withTiming).toHaveBeenCalledWith(
      -100,
      expect.objectContaining({ duration: 1000, easing: expect.any(Function) }),
    )

    withTiming.mockClear()
    const view = await render(<NoticeBar delay={0} speed={100} text="Auto notice" />)
    const autoAlert = screen.getByRole('alert')
    await layout(findLayoutNode(autoAlert, 0), 50)
    await layout(findLayoutNode(autoAlert, 1), 100)
    expect(withTiming).toHaveBeenCalledWith(-100, expect.objectContaining({ duration: 1000 }))

    withTiming.mockClear()
    await view.rerender(
      <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
        <NoticeBar delay={0} speed={100} text="Auto notice" />
      </TsukiProvider>,
    )
    const reducedAlert = screen.getByRole('alert')
    await layout(findLayoutNode(reducedAlert, 0), 50)
    await layout(findLayoutNode(reducedAlert, 1), 100)
    expect(withTiming).not.toHaveBeenCalled()
    expect(screen.getByText('Auto notice').props.ellipsizeMode).toBe('tail')
    await view.unmount()
  })

  it('measures unconstrained width with onContentSizeChange and child onLayout, then renders full scrolling text', async () => {
    withTiming.mockClear()
    const message = 'A very long notice that must scroll completely without ellipsis'
    const view = await render(<NoticeBar testID="notice" delay={0} speed={100} text={message} />)
    const alert = screen.getByRole('alert')
    await layout(findLayoutNode(alert, 0), 100)
    const measureScroll = screen.getByTestId('notice-content-measure', {
      includeHiddenElements: true,
    })
    expect(measureScroll.props).toMatchObject({
      horizontal: true,
      scrollEnabled: false,
      showsHorizontalScrollIndicator: false,
      pointerEvents: 'none',
    })
    await contentSizeChange(measureScroll, 320)
    expect(withTiming).toHaveBeenCalledWith(
      -320,
      expect.objectContaining({ duration: 3200, easing: expect.any(Function) }),
    )

    const visibleScroll = screen.getByTestId('notice-content-scroll', {
      includeHiddenElements: true,
    })
    expect(visibleScroll.props).toMatchObject({
      horizontal: true,
      scrollEnabled: false,
      showsHorizontalScrollIndicator: false,
      pointerEvents: 'none',
    })
    const visibleText = screen.getByText(message)
    expect(visibleText.props.numberOfLines).toBe(1)
    expect(visibleText.props.ellipsizeMode).toBeUndefined()
    await view.unmount()

    withTiming.mockClear()
    const utils = await render(
      <NoticeBar testID="notice2" delay={0} speed={100} text="Measured by child layout" />,
    )
    const alert2 = screen.getByRole('alert')
    await layout(findLayoutNode(alert2, 0), 80)
    await layout(findLayoutNode(alert2, 1), 240)
    expect(withTiming).toHaveBeenCalledWith(
      -240,
      expect.objectContaining({ duration: 2400, easing: expect.any(Function) }),
    )
    expect(screen.getByText('Measured by child layout').props.ellipsizeMode).toBeUndefined()
    await utils.unmount()
  })

  it('keeps single-line ellipsis when scrolling is disabled even if content overflows', async () => {
    withTiming.mockClear()
    const message = 'Static text that is wider than the available viewport'
    await render(<NoticeBar testID="static" scrollable={false} text={message} />)
    const alert = screen.getByRole('alert')
    await layout(findLayoutNode(alert, 0), 100)
    await contentSizeChange(
      screen.getByTestId('static-content-measure', { includeHiddenElements: true }),
      320,
    )
    expect(withTiming).not.toHaveBeenCalled()
    const text = screen.getByText(message)
    expect(text.props.numberOfLines).toBe(1)
    expect(text.props.ellipsizeMode).toBe('tail')
  })

  it('handles wrapping, single-line ellipsis, and scrollable precedence over wrapable', async () => {
    const view = await render(<NoticeBar scrollable={false} text="Single line" />)
    expect(screen.getByText('Single line').props.numberOfLines).toBe(1)
    expect(screen.getByText('Single line').props.ellipsizeMode).toBe('tail')

    await view.rerender(<NoticeBar scrollable={false} wrapable text="Wrapped text" />)
    expect(screen.getByText('Wrapped text').props.numberOfLines).toBeUndefined()

    await view.rerender(<NoticeBar scrollable wrapable text="Scrollable text" />)
    expect(screen.getByText('Scrollable text').props.numberOfLines).toBe(1)
  })

  it('applies theme tokens, global font scaling, and serialization', async () => {
    let resolved: ReturnType<typeof useTsukiTheme> | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    await render(
      <TsukiProvider
        theme={{
          typography: { fontScale: 1.5, fontFamily: 'Example Sans' },
          components: { NoticeBar: { minHeight: 48 } },
        }}
      >
        <ConfigProvider theme={{ components: { NoticeBar: { fontSize: 18 } } }}>
          <Probe />
          <NoticeBar testID="themed" text="Themed notice" />
        </ConfigProvider>
      </TsukiProvider>,
    )
    expect(resolved?.components.NoticeBar).toMatchObject({
      minHeight: 48,
      paddingHorizontal: 16,
      paddingVertical: 8,
      fontSize: 18,
      lineHeight: 30,
      iconSize: 16,
    })
    expect(serializeTheme(resolved!)).toMatchObject({
      '--tsuki-noticebar-min-height': '48px',
      '--tsuki-noticebar-padding-horizontal': '16px',
      '--tsuki-noticebar-padding-vertical': '8px',
      '--tsuki-noticebar-font-size': '18px',
      '--tsuki-noticebar-line-height': '30px',
      '--tsuki-noticebar-icon-size': '16px',
    })
    expect(flatten(screen.getByTestId('themed').props.style).minHeight).toBe(48)
    expect(flatten(screen.getByText('Themed notice').props.style)).toMatchObject({
      fontSize: 18,
      lineHeight: 30,
      fontFamily: 'Example Sans',
    })
  })
})
