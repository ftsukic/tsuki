/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { StyleSheet, Text as NativeText, View } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { ConfigProvider, Grid, GridItem, TsukiProvider, serializeTheme, useTsukiTheme } from '..'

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

describe('Grid', () => {
  it('renders four default columns with shared hairline borders and safe item layout', async () => {
    const ref = createRef<ComponentRef<typeof View>>()
    const view = await render(
      <Grid ref={ref} testID="grid">
        {['One', 'Two', 'Three', 'Four', 'Five'].map((label) => (
          <GridItem key={label} testID={`item-${label}`} text={label} />
        ))}
      </Grid>,
    )
    const root = screen.getByTestId('grid')
    expect(ref.current).not.toBeNull()
    expect(flatten(root.props.style)).toMatchObject({
      alignSelf: 'stretch',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderTopColor: '#E5E6EB',
      borderLeftColor: '#E5E6EB',
    })
    const cells = collectRenderedNodes(view.toJSON()).filter((node) => {
      const style = flatten(node.props?.style)
      return style.width === '25%' && style.flexBasis === '25%'
    })
    expect(cells).toHaveLength(5)
    for (const cell of cells) {
      expect(flatten(cell.props?.style)).toMatchObject({
        flexGrow: 0,
        flexShrink: 0,
        minWidth: 0,
        paddingHorizontal: 0,
        paddingVertical: 0,
      })
    }
    const item = screen.getByTestId('item-One')
    expect(item.props.accessibilityRole).toBeUndefined()
    expect(flatten(item.props.style)).toMatchObject({
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#ffffff',
      paddingHorizontal: 8,
      paddingVertical: 16,
      borderRightWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: '#E5E6EB',
      borderRadius: 0,
    })
    expect(screen.getByText('One')).toBeOnTheScreen()
  })

  it('normalizes column counts, supports horizontal direction, and center=false alignment', async () => {
    const view = await render(
      <Grid testID="grid" columnNum={3} direction="horizontal" gutter={12} center={false}>
        <GridItem testID="a" icon="★" text="A" />
        <GridItem testID="b" icon="☺" text="B" />
      </Grid>,
    )
    let json = view.toJSON()
    expect(
      collectRenderedNodes(json).filter(
        (node) => flatten(node.props?.style).width === '33.333333333333336%',
      ),
    ).toHaveLength(2)
    const item = screen.getByTestId('a')
    expect(flatten(item.props.style)).toMatchObject({
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
    })
    const content = collectRenderedNodes(json).find((node) => {
      const style = flatten(node.props?.style)
      return style.flexDirection === 'row' && style.gap === 6 && style.position === 'relative'
    })
    expect(content).toBeTruthy()

    for (const [columnNum, expected] of [
      [0, '25%'],
      [-2, '25%'],
      [Number.NaN, '25%'],
      [2.9, '50%'],
      [0.5, '100%'],
    ] as const) {
      await view.rerender(
        <Grid testID="grid" columnNum={columnNum}>
          <GridItem testID="a" text="A" />
          <GridItem testID="b" text="B" />
        </Grid>,
      )
      json = view.toJSON()
      expect(
        collectRenderedNodes(json).filter((node) => flatten(node.props?.style).width === expected),
      ).toHaveLength(2)
    }

    await view.rerender(
      <Grid testID="grid" direction="vertical">
        <GridItem testID="a" text="A" />
      </Grid>,
    )
    expect(
      collectRenderedNodes(view.toJSON()).some(
        (node) =>
          flatten(node.props?.style).flexDirection === 'column' &&
          flatten(node.props?.style).position === 'relative',
      ),
    ).toBe(true)
  })

  it('renders gutter cards, square aspect ratio, badges, and max badge rules', async () => {
    const view = await render(
      <Grid testID="grid" columnNum={3} gutter={12} square bordered>
        <GridItem testID="dot" icon="◉" text="Dot" badge />
        <GridItem testID="huge" icon="H" text="Huge" badge={120} />
        <GridItem testID="max" icon="M" text="Max" badge={12} badgeMax={9} />
        <GridItem testID="text" icon="T" text="Text" badge="NEW" />
        <GridItem testID="zero" icon="O" text="Zero" badge={0} />
        <GridItem testID="nan" icon="N" text="Invalid" badge={Number.NaN} />
      </Grid>,
    )
    const json = view.toJSON()
    const cells = collectRenderedNodes(json).filter((node) => {
      const style = flatten(node.props?.style)
      return style.width === '33.333333333333336%' && style.paddingHorizontal === 6
    })
    expect(cells).toHaveLength(6)
    expect(cells.every((cell) => flatten(cell.props?.style).paddingVertical === 6)).toBe(true)
    const itemRoot = findNodeByTestId(json, 'dot')
    expect(flatten(itemRoot?.props?.style)).toMatchObject({
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: '#E5E6EB',
      borderRadius: 8,
      aspectRatio: 1,
    })
    const dotNodes = descendantsOf(itemRoot)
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
    expect(screen.getByText('99+')).toBeOnTheScreen()
    expect(screen.getByText('9+')).toBeOnTheScreen()
    expect(screen.getByText('NEW')).toBeOnTheScreen()
    expect(screen.queryByText('0')).toBeNull()
    expect(screen.queryByText('NaN')).toBeNull()
    expect(flatten(screen.getByText('99+').props.style).color).toBe('#ffffff')
    expect(flatten(screen.getByText('99+').parent?.props.style)).toMatchObject({
      backgroundColor: '#F53F3F',
      minWidth: 16,
      height: 16,
      borderRadius: 8,
    })

    await view.rerender(
      <Grid testID="grid" columnNum={2} bordered={false}>
        <GridItem testID="a" text="A" />
        <GridItem testID="b" text="B" />
      </Grid>,
    )
    expect(flatten(screen.getByTestId('grid').props.style)).toMatchObject({
      borderTopWidth: 0,
      borderLeftWidth: 0,
    })
    expect(flatten(screen.getByTestId('a').props.style)).toMatchObject({
      borderRightWidth: 0,
      borderBottomWidth: 0,
    })
  })

  it('supports interactive press feedback, disabled state, safe children, long press, and refs', async () => {
    const onPress = jest.fn()
    const onLongPress = jest.fn()
    const itemRef = createRef<ComponentRef<typeof View>>()
    const view = await render(
      <Grid>
        <GridItem
          ref={itemRef}
          testID="press"
          text="Press"
          onPress={onPress}
          onLongPress={onLongPress}
        />
        <GridItem testID="disabled" text="Disabled" disabled onPress={onPress} />
        <GridItem testID="pressed" text="Pressed" onPress={onPress} testOnly_pressed />
        <GridItem testID="custom" icon="ignored" text="ignored">
          <View testID="custom-content">
            <NativeText>Custom content</NativeText>
          </View>
        </GridItem>
        <GridItem testID="scalar">{['Safe ', 7]}</GridItem>
      </Grid>,
    )
    const press = screen.getByTestId('press')
    expect(itemRef.current).not.toBeNull()
    expect(press.props.accessibilityRole).toBe('button')
    expect(press.props.accessibilityState).toMatchObject({ disabled: false })
    expect(press.props.accessibilityLabel).toBe('Press')
    await fireEvent.press(press)
    await fireEvent(press, 'longPress')
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onLongPress).toHaveBeenCalledTimes(1)

    const disabled = screen.getByTestId('disabled')
    expect(disabled.props.accessibilityState).toMatchObject({ disabled: true })
    expect(flatten(disabled.props.style).opacity).toBe(0.4)
    await fireEvent.press(disabled)
    expect(onPress).toHaveBeenCalledTimes(1)

    expect(flatten(screen.getByTestId('pressed').props.style).opacity).toBe(0.7)
    expect(screen.getByTestId('custom-content')).toBeTruthy()
    expect(screen.queryByText('ignored')).toBeNull()
    expect(screen.getByText('Safe 7')).toBeOnTheScreen()
    void view
  })

  it('applies semantic slots, root style precedence, and forwards Grid refs and props', async () => {
    const ref = createRef<ComponentRef<typeof View>>()
    const onLayout = jest.fn()
    const view = await render(
      <Grid
        ref={ref}
        testID="grid"
        onLayout={onLayout}
        className="mx-2"
        classNames={{ root: 'p-2' }}
        styles={{ root: { margin: 4 } }}
        style={{ margin: 8 }}
      >
        <GridItem
          testID="item"
          icon="★"
          text="Styled"
          badge={4}
          className="mx-1"
          classNames={{
            root: 'rounded-full',
            content: 'gap-2',
            icon: 'opacity-80',
            text: 'font-semibold',
            badge: 'opacity-90',
          }}
          styles={{
            root: { paddingHorizontal: 4 },
            content: { paddingVertical: 2 },
            icon: { marginBottom: 1 },
            text: { color: '#722ED1' },
            badge: { backgroundColor: '#722ED1' },
          }}
        />
      </Grid>,
    )
    const root = screen.getByTestId('grid')
    expect(root.props.onLayout).toBe(onLayout)
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('p-2')
    expect(flatten(root.props.style)).toMatchObject({ margin: 8 })
    expect(ref.current).not.toBeNull()
    const item = screen.getByTestId('item')
    expect(item.props.className).toContain('mx-1')
    expect(flatten(item.props.style).paddingHorizontal).toBe(4)
    expect(flatten(screen.getByText('Styled').props.style).color).toBe('#722ED1')
    const badge = collectRenderedNodes(view.toJSON()).find(
      (node) => flatten(node.props?.style).backgroundColor === '#722ED1',
    )
    expect(badge).toBeTruthy()
  })

  it('resolves Grid theme tokens, font scaling, serialization, and dark scheme colors', async () => {
    let resolved: ReturnType<typeof useTsukiTheme> | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    await render(
      <TsukiProvider
        scheme="dark"
        theme={{ typography: { fontScale: 1.5, fontFamily: 'Example Sans' } }}
      >
        <ConfigProvider
          theme={{
            components: {
              Grid: {
                paddingHorizontal: 10,
                paddingVertical: 14,
                iconSize: 22,
                gap: 4,
                borderRadius: 12,
              },
            },
          }}
        >
          <Probe />
          <Grid testID="grid" gutter={8}>
            <GridItem testID="item" icon="★" text="Themed" badge={3} />
          </Grid>
        </ConfigProvider>
      </TsukiProvider>,
    )
    expect(resolved?.components.Grid).toEqual({
      paddingHorizontal: 10,
      paddingVertical: 14,
      iconSize: 22,
      fontSize: 18,
      lineHeight: 24,
      gap: 4,
      borderRadius: 12,
    })
    expect(serializeTheme(resolved!)).toMatchObject({
      '--tsuki-grid-padding-horizontal': '10px',
      '--tsuki-grid-padding-vertical': '14px',
      '--tsuki-grid-icon-size': '22px',
      '--tsuki-grid-font-size': '18px',
      '--tsuki-grid-line-height': '24px',
      '--tsuki-grid-gap': '4px',
      '--tsuki-grid-border-radius': '12px',
    })
    expect(flatten(screen.getByTestId('item').props.style)).toMatchObject({
      backgroundColor: '#2E2E30',
      paddingHorizontal: 10,
      paddingVertical: 14,
      borderColor: '#3A3A3C',
      borderRadius: 12,
    })
    expect(flatten(screen.getByText('★').props.style)).toMatchObject({
      fontSize: 22,
      lineHeight: 22,
      color: '#F2F3F5',
    })
    expect(flatten(screen.getByText('Themed').props.style)).toMatchObject({
      fontSize: 18,
      lineHeight: 24,
      fontFamily: 'Example Sans',
      color: '#F2F3F5',
    })
  })
})
