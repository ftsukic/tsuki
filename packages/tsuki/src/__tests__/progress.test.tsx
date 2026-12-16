import { createRef } from 'react'
import type { ComponentRef } from 'react'
import type { View } from 'react-native'
import { StyleSheet, Text } from 'react-native'
import { render, screen } from '@testing-library/react-native'
import * as Reanimated from 'react-native-reanimated'
import { ConfigProvider, Progress, serializeTheme, TsukiProvider, useTsukiTheme } from '..'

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

const withTiming = Reanimated.withTiming as jest.Mock

afterEach(() => {
  jest.restoreAllMocks()
})

describe('Progress', () => {
  it('renders clamped percentages, default pivot text, and progressbar accessibility', async () => {
    const ref = createRef<ComponentRef<typeof View>>()
    await render(<Progress ref={ref} percentage={60} testID="progress" />)

    expect(screen.getByText('60%')).toBeOnTheScreen()
    const root = screen.getByRole('progressbar')
    expect(root.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 60 })
    expect(root.props.accessibilityRole).toBe('progressbar')
    expect(ref.current).not.toBeNull()
    expect(screen.getByTestId('progress')).toBe(root)
  })

  it('clamps out-of-range values and normalizes non-finite values to zero', async () => {
    const view = await render(<Progress percentage={140} />)
    expect(screen.getByText('100%')).toBeOnTheScreen()
    expect(screen.getByRole('progressbar').props.accessibilityValue.now).toBe(100)

    await view.rerender(<Progress percentage={-20} />)
    expect(screen.getByText('0%')).toBeOnTheScreen()
    expect(screen.getByRole('progressbar').props.accessibilityValue.now).toBe(0)

    await view.rerender(<Progress percentage={Number.NaN} />)
    expect(screen.getByText('0%')).toBeOnTheScreen()
    expect(screen.getByRole('progressbar').props.accessibilityValue.now).toBe(0)
  })

  it('hides the pivot bar surface and supports custom, scalar, array, and node pivot text', async () => {
    const view = await render(<Progress percentage={30} showPivot={false} />)
    expect(screen.queryByText('30%')).toBeNull()

    await view.rerender(<Progress percentage={30} pivotText="Syncing" pivotColor="#123456" />)
    expect(screen.getByText('Syncing')).toBeOnTheScreen()
    expect(StyleSheet.flatten(screen.getByText('Syncing').props.style)).toMatchObject({
      color: '#123456',
    })

    await view.rerender(<Progress percentage={30} pivotText={['A', 1]} />)
    expect(screen.getByText('A1')).toBeOnTheScreen()

    await view.rerender(
      <Progress percentage={30} pivotText={<Text style={{ color: 'purple' }}>Custom</Text>} />,
    )
    expect(StyleSheet.flatten(screen.getByText('Custom').props.style)).toMatchObject({
      color: 'purple',
    })
  })

  it('maps semantic statuses, lets explicit colors win, and applies token stroke geometry', async () => {
    const view = await render(<Progress percentage={50} status="success" />)
    let utils = collectRenderedNodes(view.toJSON())
    const track = utils.find((node) => flatten(node.props?.style).backgroundColor === '#00B42A')
    const rail = utils.find((node) => flatten(node.props?.style).backgroundColor === '#E5E6EB')
    expect(track).toBeTruthy()
    expect(flatten(rail?.props?.style)).toMatchObject({
      height: 6,
      borderRadius: 3,
    })
    expect(flatten(track?.props?.style)).toMatchObject({
      width: '50%',
      borderRadius: 3,
    })

    await view.rerender(
      <Progress
        percentage={25}
        status="danger"
        color="#ABCDEF"
        trackColor="#112233"
        strokeWidth={10}
        strokeLinecap="square"
      />,
    )
    utils = collectRenderedNodes(view.toJSON())
    const customTrack = utils.find(
      (node) => flatten(node.props?.style).backgroundColor === '#ABCDEF',
    )
    const customRail = utils.find(
      (node) => flatten(node.props?.style).backgroundColor === '#112233',
    )
    expect(flatten(customTrack?.props?.style)).toMatchObject({
      borderRadius: 0,
    })
    expect(flatten(customRail?.props?.style)).toMatchObject({
      height: 10,
      borderRadius: 0,
    })
  })

  it('renders a circle with svg rings, size, stroke width, colors, and line caps', async () => {
    const view = await render(
      <Progress
        type="circle"
        percentage={40}
        size={120}
        strokeWidth={8}
        status="warning"
        trackColor="#223344"
        strokeLinecap="square"
      />,
    )
    const utils = collectRenderedNodes(view.toJSON())
    const circles = utils.filter((node) => {
      const type = String(node.type)
      return type === 'RNSVGCircle' || type.endsWith('Circle')
    })
    const ringNodes = circles.filter((node) => node.props?.stroke !== undefined)
    expect(ringNodes.length).toBeGreaterThanOrEqual(2)
    expect(
      ringNodes.map((node) => (node.props?.stroke as { payload?: number } | undefined)?.payload),
    ).toEqual(expect.arrayContaining([0xffff7d00, 0xff223344]))
    for (const circle of ringNodes) {
      expect(circle.props).toMatchObject({
        cx: 60,
        cy: 60,
        r: 56,
        strokeWidth: 8,
        strokeLinecap: 2,
      })
    }
    expect(screen.getByText('40%')).toBeOnTheScreen()
    expect(screen.getByRole('progressbar').props.accessibilityValue.now).toBe(40)
  })

  it('animates updates with Reanimated timing and honors reduced motion and zero duration', async () => {
    const motionTree = (
      percentage: number,
      motion: { enabled?: boolean; reducedMotion?: 'always' | 'never'; durationScale?: number },
      duration?: number,
    ) => (
      <TsukiProvider
        theme={{
          motion,
          components: {
            Progress: duration === undefined ? undefined : { animationDuration: duration },
          },
        }}
      >
        <Progress percentage={percentage} />
      </TsukiProvider>
    )

    withTiming.mockClear()
    const view = await render(motionTree(20, { reducedMotion: 'never' }, 240))
    expect(withTiming).not.toHaveBeenCalled()

    await view.rerender(motionTree(80, { reducedMotion: 'never' }, 240))
    expect(withTiming).toHaveBeenCalledWith(
      80,
      expect.objectContaining({ duration: 240, reduceMotion: 'never' }),
      expect.any(Function),
    )

    withTiming.mockClear()
    await view.rerender(motionTree(90, { reducedMotion: 'never' }, 240))
    expect(withTiming).toHaveBeenCalledWith(
      90,
      expect.objectContaining({ duration: 240 }),
      expect.any(Function),
    )

    withTiming.mockClear()
    await view.rerender(motionTree(30, { reducedMotion: 'always' }, 240))
    expect(withTiming).not.toHaveBeenCalled()

    withTiming.mockClear()
    await view.rerender(motionTree(70, { reducedMotion: 'never' }, 0))
    expect(withTiming).not.toHaveBeenCalled()
  })

  it('scales duration by durationScale', async () => {
    withTiming.mockClear()
    const view = await render(
      <TsukiProvider theme={{ motion: { durationScale: 2 } }}>
        <Progress percentage={20} />
      </TsukiProvider>,
    )
    await view.rerender(
      <TsukiProvider theme={{ motion: { durationScale: 2 } }}>
        <Progress percentage={80} />
      </TsukiProvider>,
    )
    expect(withTiming).toHaveBeenCalledWith(
      80,
      expect.objectContaining({ duration: 480 }),
      expect.any(Function),
    )
  })

  it('supports theme token overrides, font scaling, serialization, and semantic style precedence', async () => {
    let resolved: ReturnType<typeof useTsukiTheme> | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    await render(
      <TsukiProvider scheme="dark" theme={{ typography: { fontScale: 1.5 } }}>
        <ConfigProvider
          theme={{
            components: {
              Progress: {
                height: 9,
                circleSize: 100,
                circleStrokeWidth: 7,
                pivotFontSize: 12,
                pivotLineHeight: 18,
                animationDuration: 300,
              },
            },
          }}
        >
          <Probe />
        </ConfigProvider>
      </TsukiProvider>,
    )
    expect(resolved?.components.Progress).toMatchObject({
      height: 9,
      circleSize: 100,
      circleStrokeWidth: 7,
      pivotFontSize: 12,
      pivotLineHeight: 18,
      animationDuration: 300,
    })

    const variables = serializeTheme(resolved!)
    expect(variables).toMatchObject({
      '--tsuki-progress-height': '9px',
      '--tsuki-progress-circle-size': '100px',
      '--tsuki-progress-circle-stroke-width': '7px',
      '--tsuki-progress-pivot-font-size': '12px',
      '--tsuki-progress-pivot-line-height': '18px',
      '--tsuki-progress-animation-duration': '300ms',
    })

    await render(
      <Progress
        testID="progress"
        percentage={50}
        className="mx-2"
        classNames={{ root: 'p-2', track: 'rounded-full' }}
        styles={{ root: { margin: 4 }, track: { backgroundColor: 'purple' } }}
        style={{ margin: 8 }}
      />,
    )
    const root = screen.getByTestId('progress')
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('p-2')
    expect(StyleSheet.flatten(root.props.style)).toMatchObject({ width: '100%', margin: 8 })
    const utils = collectRenderedNodes(root)
    expect(utils.some((node) => flatten(node.props?.style).backgroundColor === 'purple')).toBe(true)
  })
})
