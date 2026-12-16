import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { render, screen } from '@testing-library/react-native'
import * as Reanimated from 'react-native-reanimated'
import { ConfigProvider, Skeleton, TsukiProvider, serializeTheme, useTsukiTheme } from '..'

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

const withRepeat = Reanimated.withRepeat as jest.Mock
const withTiming = Reanimated.withTiming as jest.Mock

afterEach(() => {
  jest.restoreAllMocks()
})

describe('Skeleton', () => {
  it('renders accessible loading placeholders with default title, avatar, row, and fill behavior', async () => {
    const view = await render(<Skeleton testID="skeleton" />)
    const root = screen.getByTestId('skeleton')
    expect(root.props).toMatchObject({
      accessible: true,
      accessibilityRole: 'progressbar',
      accessibilityState: { busy: true },
    })
    expect(flatten(root.props.style)).toMatchObject({ width: '100%' })
    const utils = collectRenderedNodes(view.toJSON())
    const fillBlocks = utils.filter(
      (node) =>
        flatten(node.props?.style).backgroundColor === '#F2F3F5' &&
        flatten(node.props?.style).height !== undefined,
    )
    expect(fillBlocks).toHaveLength(3)
    expect(
      fillBlocks.map((node) => ({
        height: flatten(node.props?.style).height,
        width: flatten(node.props?.style).width,
      })),
    ).toEqual([
      { height: 16, width: '100%' },
      { height: 16, width: '100%' },
      { height: 16, width: '60%' },
    ])

    await view.rerender(
      <TsukiProvider scheme="dark">
        <Skeleton testID="skeleton" />
      </TsukiProvider>,
    )
    expect(
      collectRenderedNodes(view.toJSON()).some(
        (node) => flatten(node.props?.style).backgroundColor === '#2E2E30',
      ),
    ).toBe(true)
  })

  it('renders safe scalar and array children with full ViewProps and ref forwarding when loading is false', async () => {
    const ref = createRef<ComponentRef<typeof View>>()
    const onLayout = jest.fn()
    const view = await render(
      <Skeleton
        ref={ref}
        loading={false}
        testID="content"
        onLayout={onLayout}
        style={{ margin: 4 }}
      >
        {['Real ', 42]}
      </Skeleton>,
    )
    expect(screen.getByText('Real 42')).toBeOnTheScreen()
    const root = screen.getByTestId('content')
    expect(root.props.onLayout).toBe(onLayout)
    expect(root.props.accessibilityRole).toBeUndefined()
    expect(root.props.accessibilityState).toBeUndefined()
    expect(ref.current).not.toBeNull()
    expect(flatten(root.props.style)).toMatchObject({ width: '100%', margin: 4 })

    await view.rerender(
      <Skeleton loading={false}>
        <View testID="custom-content">
          <Text>Custom</Text>
        </View>
      </Skeleton>,
    )
    expect(screen.getByTestId('custom-content')).toBeTruthy()
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('supports avatar shapes and sizes, title/row widths, round capsules, and normalized row counts', async () => {
    const view = await render(
      <Skeleton
        testID="skeleton"
        avatar
        avatarSize={48}
        avatarShape="square"
        title
        titleWidth="30%"
        row={4}
        rowWidth={['90%', '80%']}
        round
      />,
    )
    let utils = collectRenderedNodes(view.toJSON())
    const avatar = utils.find((node) => {
      const style = flatten(node.props?.style)
      return style.backgroundColor === '#F2F3F5' && style.width === 48 && style.height === 48
    })
    expect(flatten(avatar?.props?.style)).toMatchObject({
      marginRight: 12,
      borderRadius: 4,
    })
    const title = utils.find((node) => {
      const style = flatten(node.props?.style)
      return style.backgroundColor === '#F2F3F5' && style.height === 18
    })
    expect(flatten(title?.props?.style)).toMatchObject({
      width: '30%',
      borderRadius: 9999,
    })
    const rows = utils.filter((node) => {
      const style = flatten(node.props?.style)
      return style.backgroundColor === '#F2F3F5' && style.height === 16
    })
    expect(rows.map((row) => flatten(row.props?.style).width)).toEqual([
      '90%',
      '80%',
      '100%',
      '60%',
    ])
    expect(rows.every((row) => flatten(row.props?.style).borderRadius === 9999)).toBe(true)

    await view.rerender(
      <Skeleton avatar avatarSize={40} avatarShape="round" title={false} row={0} />,
    )
    utils = collectRenderedNodes(view.toJSON())
    expect(
      utils.some((node) => {
        const style = flatten(node.props?.style)
        return style.backgroundColor === '#F2F3F5' && style.height === 16
      }),
    ).toBe(false)
    const roundAvatar = utils.find((node) => {
      const style = flatten(node.props?.style)
      return style.backgroundColor === '#F2F3F5' && style.width === 40 && style.height === 40
    })
    expect(flatten(roundAvatar?.props?.style).borderRadius).toBe(20)

    await view.rerender(<Skeleton row={Number.NaN} />)
    expect(
      collectRenderedNodes(view.toJSON()).filter(
        (node) => flatten(node.props?.style).height === 16,
      ),
    ).toHaveLength(0)
    await view.rerender(<Skeleton row={-3} />)
    expect(
      collectRenderedNodes(view.toJSON()).filter(
        (node) => flatten(node.props?.style).height === 16,
      ),
    ).toHaveLength(0)
    await view.rerender(<Skeleton row={100} />)
    expect(
      collectRenderedNodes(view.toJSON()).filter(
        (node) => flatten(node.props?.style).height === 16,
      ),
    ).toHaveLength(32)
  })

  it('applies semantic classes, slot styles, and root style precedence', async () => {
    const view = await render(
      <Skeleton
        testID="skeleton"
        avatar
        title
        row={1}
        rowWidth="75%"
        className="mx-2"
        classNames={{
          root: 'p-2',
          avatar: 'rounded-full',
          content: 'gap-1',
          title: 'opacity-90',
          paragraph: 'px-1',
          row: 'rounded-lg',
        }}
        styles={{
          root: { margin: 4 },
          avatar: { marginRight: 5 },
          content: { paddingLeft: 3 },
          title: { opacity: 0.5 },
          paragraph: { paddingRight: 2 },
          row: { height: 20 },
        }}
        style={{ margin: 8 }}
      />,
    )
    const root = screen.getByTestId('skeleton')
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('p-2')
    expect(flatten(root.props.style)).toMatchObject({ width: '100%', margin: 8 })
    const utils = collectRenderedNodes(view.toJSON())
    expect(
      utils.some(
        (node) =>
          flatten(node.props?.style).marginRight === 5 && flatten(node.props?.style).width === 40,
      ),
    ).toBe(true)
    expect(utils.some((node) => flatten(node.props?.style).opacity === 0.5)).toBe(true)
    expect(utils.some((node) => flatten(node.props?.style).paddingRight === 2)).toBe(true)
    expect(
      utils.some((node) => {
        const style = flatten(node.props?.style)
        return style.height === 20 && style.width === '75%'
      }),
    ).toBe(true)
  })

  it('runs the Reanimated breathing loop and honors animate, reduced motion, enabled, and durationScale', async () => {
    withRepeat.mockClear()
    withTiming.mockClear()
    let view = await render(
      <TsukiProvider theme={{ motion: { reducedMotion: 'never' } }}>
        <Skeleton row={1} />
      </TsukiProvider>,
    )
    expect(withRepeat).toHaveBeenCalledTimes(1)
    expect(withRepeat).toHaveBeenCalledWith(expect.anything(), -1, false)
    expect(withTiming).toHaveBeenCalledWith(
      0.45,
      expect.objectContaining({ duration: 600, easing: expect.any(Function) }),
    )
    expect(withTiming).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ duration: 600, easing: expect.any(Function) }),
    )
    await view.unmount()

    withRepeat.mockClear()
    withTiming.mockClear()
    view = await render(
      <TsukiProvider theme={{ motion: { reducedMotion: 'never', durationScale: 2 } }}>
        <Skeleton row={1} />
      </TsukiProvider>,
    )
    expect(withTiming).toHaveBeenCalledWith(0.45, expect.objectContaining({ duration: 1200 }))
    expect(withTiming).toHaveBeenCalledWith(1, expect.objectContaining({ duration: 1200 }))
    await view.unmount()

    for (const element of [
      <TsukiProvider key="reduced" theme={{ motion: { reducedMotion: 'always' } }}>
        <Skeleton row={1} />
      </TsukiProvider>,
      <TsukiProvider key="disabled" theme={{ motion: { enabled: false } }}>
        <Skeleton row={1} />
      </TsukiProvider>,
      <TsukiProvider key="animate" theme={{ motion: { reducedMotion: 'never' } }}>
        <Skeleton row={1} animate={false} />
      </TsukiProvider>,
      <TsukiProvider key="loading" theme={{ motion: { reducedMotion: 'never' } }}>
        <Skeleton row={1} loading={false} />
      </TsukiProvider>,
    ]) {
      withRepeat.mockClear()
      withTiming.mockClear()
      const view = await render(element)
      expect(withRepeat).not.toHaveBeenCalled()
      expect(withTiming).not.toHaveBeenCalled()
      await view.unmount()
    }
  })

  it('resolves Skeleton theme tokens, overrides, and serialization', async () => {
    let resolved: ReturnType<typeof useTsukiTheme> | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    await render(
      <TsukiProvider scheme="light">
        <ConfigProvider
          theme={{
            components: {
              Skeleton: {
                avatarSize: 56,
                rowHeight: 20,
                rowGap: 10,
                titleHeight: 22,
                borderRadius: 8,
                animationDuration: 800,
              },
            },
          }}
        >
          <Probe />
        </ConfigProvider>
      </TsukiProvider>,
    )
    expect(resolved?.components.Skeleton).toEqual({
      avatarSize: 56,
      rowHeight: 20,
      rowGap: 10,
      titleHeight: 22,
      borderRadius: 8,
      animationDuration: 800,
    })
    expect(serializeTheme(resolved!)).toMatchObject({
      '--tsuki-skeleton-avatar-size': '56px',
      '--tsuki-skeleton-row-height': '20px',
      '--tsuki-skeleton-row-gap': '10px',
      '--tsuki-skeleton-title-height': '22px',
      '--tsuki-skeleton-border-radius': '8px',
      '--tsuki-skeleton-animation-duration': '800ms',
    })
  })
})
