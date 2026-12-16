import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { Button, ConfigProvider, serializeTheme, TsukiProvider, Watermark, useTsukiTheme } from '..'
import type { View } from 'react-native'
import { StyleSheet, Text } from 'react-native'
import { getWatermarkGrid } from '../watermark/grid'

async function fireLayout(
  target: Parameters<typeof fireEvent.layout>[0],
  layout: Parameters<typeof fireEvent.layout>[1],
) {
  // RNTL v14 returns a Promise here; awaiting it commits the layout update before assertions.
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.layout(target, layout)
}

async function press(target: Parameters<typeof fireEvent.press>[0]) {
  // RNTL v14 returns a Promise here; await it so event-driven state has committed before assertions.
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.press(target)
}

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

describe('getWatermarkGrid', () => {
  const base = {
    containerWidth: 320,
    containerHeight: 240,
    width: 120,
    height: 64,
    gapX: 24,
    gapY: 48,
    offsetX: 0,
    offsetY: 0,
  }

  it('calculates boundary coverage and stagger offsets', () => {
    const staggered = getWatermarkGrid(base)
    const matrix = getWatermarkGrid({ ...base, staggered: false })
    expect(staggered.rowCount).toBeGreaterThan(0)
    expect(staggered.columnCount).toBeGreaterThan(matrix.columnCount)
    expect(staggered.staggerOffset).toBe(72)
    expect(matrix.staggerOffset).toBe(0)
    expect(staggered.startX).toBeLessThan(0)
    expect(staggered.startY).toBeLessThan(0)
  })

  it('normalizes invalid dimensions and negative gaps and bounds large offsets and tile counts', () => {
    const invalid = getWatermarkGrid({
      ...base,
      containerWidth: Number.NaN,
      width: Number.POSITIVE_INFINITY,
      height: -1,
      gapX: -50,
      gapY: Number.NaN,
      offsetX: 1e12,
      offsetY: -1e12,
      rotate: Number.NaN,
    })
    expect(invalid.rowCount).toBeLessThanOrEqual(32)
    expect(invalid.columnCount).toBe(0)
    const bounded = getWatermarkGrid({
      ...base,
      containerWidth: 1e12,
      containerHeight: 1e12,
      width: 0.001,
      height: 0.001,
      gapX: 0,
      gapY: 0,
      offsetX: -1e12,
      offsetY: 1e12,
    })
    expect(bounded.rowCount).toBeLessThanOrEqual(32)
    expect(bounded.columnCount).toBeLessThanOrEqual(32)
    expect(bounded.rowCount * bounded.columnCount).toBeLessThanOrEqual(1000)
  })
})

describe('Watermark', () => {
  it('uses the default text color for each scheme', async () => {
    function ThemeColor() {
      return <Text>{useTsukiTheme().components.Watermark.color}</Text>
    }
    await render(
      <>
        <TsukiProvider scheme="light">
          <ThemeColor />
        </TsukiProvider>
        <TsukiProvider scheme="dark">
          <ThemeColor />
        </TsukiProvider>
      </>,
    )
    expect(screen.getByText('#1D2129')).toBeTruthy()
    expect(screen.getByText('#F2F3F5')).toBeTruthy()
  })

  it('renders tiled single and multiline text and omits an empty overlay', async () => {
    const { rerender, toJSON } = await render(<Watermark content="Acme" testID="watermark" />)
    await fireLayout(screen.getByTestId('watermark'), { x: 0, y: 0, width: 280, height: 160 })
    const renderedTexts = collectRenderedNodes(toJSON()).filter(
      (node) => node.type === 'Text' && node.children?.join('') === 'Acme',
    )
    expect(renderedTexts.length).toBeGreaterThan(1)
    await rerender(<Watermark content={['Acme', '0482']} testID="watermark" />)
    expect(
      collectRenderedNodes(toJSON()).filter(
        (node) => node.type === 'Text' && node.children?.join('') === 'Acme\n0482',
      ).length,
    ).toBeGreaterThan(1)
    await rerender(
      <Watermark content={['', '']} testID="watermark">
        <Text>Child</Text>
      </Watermark>,
    )
    expect(
      collectRenderedNodes(screen.getByTestId('watermark')).some(
        (node) => node.props?.pointerEvents === 'none',
      ),
    ).toBe(false)
    expect(screen.getByText('Child')).toBeTruthy()
  })

  it('prefers the image and forwards its resize mode', async () => {
    const { toJSON } = await render(
      <Watermark
        content="Should not render"
        image={{ uri: 'data:image/png;base64,AA==' }}
        imageResizeMode="cover"
        testID="watermark"
      />,
    )
    await fireLayout(screen.getByTestId('watermark'), { x: 0, y: 0, width: 180, height: 100 })
    expect(screen.queryByText('Should not render')).toBeNull()
    expect(
      collectRenderedNodes(toJSON())
        .filter((node) => node.props?.source !== undefined)
        .every((node) => node.props?.resizeMode === 'cover'),
    ).toBe(true)
  })

  it('keeps the overlay decorative and allows child button presses through', async () => {
    const onPress = jest.fn()
    await render(
      <Watermark testID="watermark" content="Stamp">
        <Button onPress={onPress}>Continue</Button>
      </Watermark>,
    )
    const overlay = collectRenderedNodes(screen.getByTestId('watermark')).find(
      (node) => node.props?.pointerEvents === 'none',
    )
    expect(overlay?.props).toMatchObject({
      accessible: false,
      accessibilityElementsHidden: true,
      importantForAccessibility: 'no-hide-descendants',
    })
    await press(screen.getByText('Continue'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('forwards refs and layout events while updating only changed layout dimensions', async () => {
    const onLayout = jest.fn()
    const ref = createRef<ComponentRef<typeof View>>()
    await render(<Watermark ref={ref} onLayout={onLayout} testID="watermark" content="stamp" />)
    const root = screen.getByTestId('watermark')
    expect(ref.current).toBeTruthy()
    const event = { nativeEvent: { layout: { x: 0, y: 0, width: 100, height: 80 } } }
    await fireLayout(root, event.nativeEvent.layout)
    await fireLayout(root, event.nativeEvent.layout)
    expect(onLayout).toHaveBeenCalledTimes(2)
  })

  it('applies semantic classes, root style precedence, and slot styles', async () => {
    const { toJSON } = await render(
      <Watermark
        testID="watermark"
        content="Stamp"
        className="m-2"
        classNames={{ root: 'p-2', text: 'font-bold' }}
        styles={{ root: { margin: 4 }, text: { color: 'red' } }}
        style={{ margin: 8 }}
      />,
    )
    const root = screen.getByTestId('watermark')
    await fireLayout(root, { x: 0, y: 0, width: 180, height: 100 })
    expect(root.props.className).toContain('m-2')
    expect(root.props.className).toContain('p-2')
    expect(StyleSheet.flatten(root.props.style)).toMatchObject({ position: 'relative', margin: 8 })
    const text = collectRenderedNodes(toJSON()).find(
      (node) => node.type === 'Text' && node.children?.join('') === 'Stamp',
    )
    expect(StyleSheet.flatten(text?.props?.style as never)).toMatchObject({ color: 'red' })
  })

  it('uses scheme colors, ConfigProvider overrides, and global font scaling', async () => {
    function ThemeProbe() {
      const resolved = useTsukiTheme()
      return (
        <Text testID="theme-probe">
          {JSON.stringify({
            tokens: resolved.components.Watermark,
            rotate: serializeTheme(resolved)['--tsuki-watermark-rotate'],
            zIndex: serializeTheme(resolved)['--tsuki-watermark-z-index'],
          })}
        </Text>
      )
    }
    const { toJSON } = await render(
      <TsukiProvider scheme="dark" theme={{ typography: { fontScale: 1.5 } }}>
        <ConfigProvider theme={{ components: { Watermark: { color: 'purple', fontSize: 20 } } }}>
          <ThemeProbe />
          <Watermark testID="watermark" content="Themed">
            <Text>Content</Text>
          </Watermark>
        </ConfigProvider>
      </TsukiProvider>,
    )
    await fireLayout(screen.getByTestId('watermark'), { x: 0, y: 0, width: 180, height: 100 })
    const probeText = screen.getByTestId('theme-probe').props.children as string
    expect(probeText).toContain('"color":"purple"')
    expect(probeText).toContain('"fontSize":20')
    expect(probeText).toContain('"lineHeight":27')
    expect(probeText).toContain('-22deg')
    expect(probeText).toContain('"zIndex":"1"')
    const watermarkText = collectRenderedNodes(toJSON()).find(
      (node) => node.type === 'Text' && node.children?.join('') === 'Themed',
    )
    expect(StyleSheet.flatten(watermarkText?.props?.style as never)).toMatchObject({
      color: 'purple',
      fontSize: 20,
      lineHeight: 27,
    })
  })
})
