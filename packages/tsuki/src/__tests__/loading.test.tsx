import { render, screen } from '@testing-library/react-native'
import { AccessibilityInfo, StyleSheet } from 'react-native'
import * as Reanimated from 'react-native-reanimated'
import { ConfigProvider, Loading, Text, TsukiProvider } from '..'
import { createMotionSpin } from '../motion/animation'
import { getDefaultTheme } from '../theme/defaults'
import { mergeTheme } from '../theme/merge-theme'
import { serializeTheme } from '../theme/serialize-theme'

const withRepeatMock = Reanimated.withRepeat as jest.Mock
const withTimingMock = Reanimated.withTiming as jest.Mock

function countNodeType(instance: unknown, type: unknown): number {
  if (typeof instance !== 'object' || instance === null) return 0
  const node = instance as { type?: unknown; children?: unknown[] }
  const count = node.type === type ? 1 : 0
  return (
    count +
    (node.children ?? []).reduce<number>((total, child) => total + countNodeType(child, type), 0)
  )
}

function countBareTextChildren(instance: unknown): number {
  if (Array.isArray(instance)) {
    return instance.reduce<number>((total, child) => total + countBareTextChildren(child), 0)
  }

  if (typeof instance !== 'object' || instance === null) return 0

  const node = instance as { type?: unknown; children?: unknown[] }
  const isTextNode = node.type === 'Text' || node.type === 'RCTText'

  return (node.children ?? []).reduce<number>((total, child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      return total + (isTextNode ? 0 : 1)
    }

    return total + countBareTextChildren(child)
  }, 0)
}

beforeEach(() => {
  withRepeatMock.mockClear()
  withTimingMock.mockClear()
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('Loading', () => {
  it('renders a circular progress indicator with progressbar accessibility by default', async () => {
    await render(
      <Loading
        testID="loading"
        accessibilityLabel="Saving changes"
        accessibilityState={{ disabled: true }}
      />,
    )
    const root = screen.getByTestId('loading')

    expect(root.props.accessibilityRole).toBe('progressbar')
    expect(root.props.accessibilityLabel).toBe('Saving changes')
    expect(root.props.accessibilityState).toEqual({ busy: true, disabled: true })
    expect(countNodeType(root, 'RNSVGCircle')).toBe(1)
  })

  it('renders eight spinner segments and applies theme-scaled motion on the UI runtime', async () => {
    await render(
      <TsukiProvider
        scheme="light"
        theme={{ motion: { reducedMotion: 'never', durationScale: 1.5 } }}
      >
        <Loading type="spinner" testID="spinner" />
      </TsukiProvider>,
    )
    const root = screen.getByTestId('spinner')
    const indicator = root.children[0]

    expect(countNodeType(root, 'RNSVGCircle')).toBe(0)
    expect(countNodeType(indicator, 'View')).toBe(10)
    expect(withTimingMock).toHaveBeenCalledWith(
      360,
      expect.objectContaining({ duration: 1200, easing: expect.any(Function) }),
    )
    expect(withRepeatMock).toHaveBeenCalledWith(expect.anything(), -1, false)
  })

  it('stops spinning for Reduced Motion and a zero duration', async () => {
    await render(
      <TsukiProvider scheme="light" theme={{ motion: { reducedMotion: 'always' } }}>
        <Loading type="spinner" />
      </TsukiProvider>,
    )
    expect(withRepeatMock).not.toHaveBeenCalled()

    await render(
      <TsukiProvider scheme="light" theme={{ motion: { enabled: false, reducedMotion: 'never' } }}>
        <Loading type="spinner" />
      </TsukiProvider>,
    )
    expect(withRepeatMock).not.toHaveBeenCalled()

    await render(
      <ConfigProvider theme={{ components: { Loading: { duration: 0 } } }}>
        <Loading type="spinner" />
      </ConfigProvider>,
    )
    expect(withRepeatMock).not.toHaveBeenCalled()
    expect(createMotionSpin(0, 1)).toBeNull()
    expect(createMotionSpin(800, 0)).toBeNull()
  })

  it('renders text with theme classes and honors explicit colors, size and style precedence', async () => {
    await render(
      <Loading
        className="px-4"
        classNames={{ root: 'bg-blue-500 px-2', text: 'font-semibold' }}
        size={32}
        styles={{ root: { opacity: 0.2 }, text: { lineHeight: 26 } }}
        style={{ opacity: 0.7 }}
        textColor="#123456"
        textSize={20}
        testID="labeled-loading"
      >
        Downloading
      </Loading>,
    )
    const root = screen.getByTestId('labeled-loading')
    const text = screen.getByText('Downloading')
    const textStyle = StyleSheet.flatten(text.props.style)
    const indicator = root.children[0]

    expect(root.props.className).toContain('px-4')
    expect(StyleSheet.flatten(root.props.style)?.opacity).toBe(0.7)
    expect(indicator).toMatchObject({
      props: {
        style: expect.arrayContaining([expect.objectContaining({ width: 32, height: 32 })]),
      },
    })
    expect(text.props.className).toContain('font-semibold')
    expect(textStyle).toMatchObject({ color: '#123456', fontSize: 20, lineHeight: 26 })
  })

  it('wraps interpolated text in one styled Text node', async () => {
    const view = await render(<Loading textColor="#0f766e">Syncing {50}%</Loading>)
    const labels = screen.getAllByText('Syncing 50%')

    expect(labels).toHaveLength(1)
    expect(StyleSheet.flatten(labels[0].props.style)).toMatchObject({ color: '#0f766e' })
    expect(countBareTextChildren(view.toJSON())).toBe(0)
  })

  it('provides mergeable, serializable component tokens', () => {
    expect(getDefaultTheme('light').components.Loading).toEqual({
      size: 24,
      textSize: 13,
      gap: 8,
      duration: 800,
    })

    const theme = mergeTheme(getDefaultTheme('light'), {
      components: { Loading: { size: 36, duration: 1250 } },
    })
    expect(theme.components.Loading).toMatchObject({
      size: 36,
      textSize: 13,
      gap: 8,
      duration: 1250,
    })
    expect(serializeTheme(theme)).toMatchObject({
      '--tsuki-loading-size': '36px',
      '--tsuki-loading-text-size': '13px',
      '--tsuki-loading-gap': '8px',
      '--tsuki-loading-duration': '1250ms',
    })
  })

  it('provides the text class context to custom text children', async () => {
    await render(
      <Loading classNames={{ text: 'text-fuchsia-500' }}>
        <Text testID="custom-loading-text">Syncing</Text>
      </Loading>,
    )

    expect(screen.getByText('Syncing').props.className).toContain('text-fuchsia-500')
  })
})
