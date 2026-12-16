/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import type { View } from 'react-native'
import { StyleSheet } from 'react-native'
import * as Reanimated from 'react-native-reanimated'
import {
  Collapse,
  CollapseItem,
  ConfigProvider,
  Icon,
  TsukiProvider,
  serializeTheme,
  useTsukiTheme,
} from '..'

interface RenderedNode {
  type?: unknown
  props?: Record<string, unknown>
  children?: unknown[]
}

interface TestNode {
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

function findLayoutNode(root: unknown): TestNode {
  const pending: TestNode[] = [root as TestNode]
  while (pending.length > 0) {
    const candidate = pending.shift() as TestNode
    if (typeof candidate.props?.onLayout === 'function') return candidate
    pending.push(
      ...(candidate.children ?? []).filter(
        (child): child is TestNode => typeof child === 'object' && child !== null,
      ),
    )
  }
  throw new Error('Collapse content layout node was not rendered')
}

async function fireLayout(node: TestNode, height: number) {
  const onLayout = node.props?.onLayout
  if (typeof onLayout !== 'function') throw new Error('Expected a layout handler')
  await act(async () => {
    ;(onLayout as (event: unknown) => void)({
      nativeEvent: { layout: { height } },
    })
  })
}

function findArrowTransform(root: unknown): unknown {
  const arrow = collectRenderedNodes(root).find((node) => {
    const style = flatten(node.props?.style)
    return Array.isArray(style.transform)
  })
  const transform = flatten(arrow?.props?.style).transform as Array<{ rotate?: string }> | undefined
  return transform?.[0]?.rotate
}

const withTiming = Reanimated.withTiming as jest.Mock

afterEach(() => {
  cleanup()
  jest.restoreAllMocks()
})

describe('Collapse', () => {
  it('supports uncontrolled multi-open state, defaults, callbacks, and accessibility', async () => {
    const onChange = jest.fn()
    await render(
      <Collapse defaultValue="first" onChange={onChange}>
        <CollapseItem name="first" testID="first" title="First">
          First body
        </CollapseItem>
        <CollapseItem name="second" testID="second" title="Second">
          Second body
        </CollapseItem>
        <CollapseItem name="third" testID="third" title="Third">
          Third body
        </CollapseItem>
      </Collapse>,
    )
    expect(screen.getByRole('button', { name: 'First' }).props.accessibilityState).toMatchObject({
      expanded: true,
      disabled: false,
    })
    expect(screen.getByTestId('second').props.accessibilityState).toMatchObject({
      expanded: false,
      disabled: false,
    })
    await fireEvent.press(screen.getByTestId('second'))
    expect(onChange).toHaveBeenLastCalledWith(['first', 'second'])
    expect(screen.getByTestId('first').props.accessibilityState.expanded).toBe(true)
    expect(screen.getByTestId('second').props.accessibilityState.expanded).toBe(true)
    await fireEvent.press(screen.getByTestId('first'))
    expect(onChange).toHaveBeenLastCalledWith(['second'])
    expect(screen.getByTestId('first').props.accessibilityState.expanded).toBe(false)
    expect(screen.getByTestId('second').props.accessibilityState.expanded).toBe(true)
  })

  it('supports controlled values without mutating until parent rerenders and numeric names', async () => {
    const onChange = jest.fn()
    const tree = (value: string | string[]) => (
      <Collapse value={value} onChange={onChange}>
        <CollapseItem name="first" testID="first" title="First" />
        <CollapseItem name="second" testID="second" title="Second" />
      </Collapse>
    )
    const view = await render(tree('first'))
    await fireEvent.press(screen.getByTestId('second'))
    expect(onChange).toHaveBeenCalledWith(['first', 'second'])
    expect(screen.getByTestId('first').props.accessibilityState.expanded).toBe(true)
    expect(screen.getByTestId('second').props.accessibilityState.expanded).toBe(false)
    await view.rerender(tree(['first', 'second']))
    expect(screen.getByTestId('second').props.accessibilityState.expanded).toBe(true)
    await view.unmount()

    const numericChange = jest.fn()
    await render(
      <Collapse defaultValue={1} onChange={numericChange}>
        <CollapseItem name={1} testID="one" title="One" />
        <CollapseItem name={2} testID="two" title="Two" />
      </Collapse>,
    )
    expect(screen.getByTestId('one').props.accessibilityState.expanded).toBe(true)
    await fireEvent.press(screen.getByTestId('two'))
    expect(numericChange).toHaveBeenLastCalledWith([1, 2])
    expect(screen.getByTestId('two').props.accessibilityState.expanded).toBe(true)
  })

  it('supports accordion replacement, closing to an empty string, and array input', async () => {
    const onChange = jest.fn()
    const view = await render(
      <Collapse accordion defaultValue="first" onChange={onChange}>
        <CollapseItem name="first" testID="first" title="First" />
        <CollapseItem name="second" testID="second" title="Second" />
      </Collapse>,
    )
    await fireEvent.press(screen.getByTestId('second'))
    expect(onChange).toHaveBeenLastCalledWith('second')
    expect(screen.getByTestId('first').props.accessibilityState.expanded).toBe(false)
    expect(screen.getByTestId('second').props.accessibilityState.expanded).toBe(true)
    await fireEvent.press(screen.getByTestId('second'))
    expect(onChange).toHaveBeenLastCalledWith('')
    expect(screen.getByTestId('second').props.accessibilityState.expanded).toBe(false)
    await view.unmount()

    const controlledChange = jest.fn()
    const { rerender: rerenderControlled } = await render(
      <Collapse accordion value={['first', 'second']} onChange={controlledChange}>
        <CollapseItem name="first" testID="first" title="First" />
        <CollapseItem name="second" testID="second" title="Second" />
      </Collapse>,
    )
    expect(screen.getByTestId('first').props.accessibilityState.expanded).toBe(true)
    expect(screen.getByTestId('second').props.accessibilityState.expanded).toBe(false)
    await fireEvent.press(screen.getByTestId('second'))
    expect(controlledChange).toHaveBeenLastCalledWith('second')
    await rerenderControlled(
      <Collapse accordion value="second" onChange={controlledChange}>
        <CollapseItem name="first" testID="first" title="First" />
        <CollapseItem name="second" testID="second" title="Second" />
      </Collapse>,
    )
    expect(screen.getByTestId('second').props.accessibilityState.expanded).toBe(true)
    await fireEvent.press(screen.getByTestId('second'))
    expect(controlledChange).toHaveBeenLastCalledWith('')
  })

  it('blocks disabled items, exposes disabled state, and applies 0.4 opacity', async () => {
    const onChange = jest.fn()
    const view = await render(
      <Collapse defaultValue="available" onChange={onChange}>
        <CollapseItem name="available" testID="available" title="Available" />
        <CollapseItem disabled name="disabled" testID="disabled" title="Disabled" />
      </Collapse>,
    )
    const disabledHeader = screen.getByTestId('disabled')
    expect(disabledHeader.props.accessibilityState).toMatchObject({
      expanded: false,
      disabled: true,
    })
    expect(flatten(disabledHeader.parent?.props.style).opacity).toBe(0.4)
    await fireEvent.press(disabledHeader)
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByTestId('disabled').props.accessibilityState.expanded).toBe(false)
    await fireEvent.press(screen.getByTestId('available'))
    expect(onChange).toHaveBeenLastCalledWith([])
    expect(screen.getByTestId('available').props.accessibilityState.expanded).toBe(false)
    await view.unmount()
  })

  it('renders shared outer borders, adjacent dividers, root slot styling, and static Collapse.Item', async () => {
    expect(Collapse.Item).toBe(CollapseItem)
    const view = await render(
      <Collapse
        testID="collapse"
        defaultValue="second"
        className="mx-2"
        classNames={{ root: 'p-2' }}
        styles={{ root: { margin: 4 } }}
        style={{ margin: 8 }}
      >
        <CollapseItem name="first" title="First" />
        <CollapseItem name="second" title="Second" />
        <CollapseItem name="third" title="Third" />
      </Collapse>,
    )
    const root = screen.getByTestId('collapse')
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('p-2')
    expect(flatten(root.props.style)).toMatchObject({
      margin: 8,
      alignSelf: 'stretch',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderTopColor: '#E5E6EB',
      borderBottomColor: '#E5E6EB',
    })
    const dividers = collectRenderedNodes(view.toJSON()).filter((node) => {
      const style = flatten(node.props?.style)
      return (
        style.position === 'absolute' &&
        style.top === 0 &&
        style.left === 16 &&
        style.right === 16 &&
        style.height === StyleSheet.hairlineWidth &&
        style.backgroundColor === '#E5E6EB'
      )
    })
    expect(dividers).toHaveLength(2)

    await view.rerender(
      <Collapse testID="collapse" bordered={false}>
        <CollapseItem name="first" title="First" />
        <CollapseItem name="second" title="Second" />
      </Collapse>,
    )
    expect(flatten(screen.getByTestId('collapse').props.style)).toMatchObject({
      borderTopWidth: 0,
      borderBottomWidth: 0,
    })
    expect(
      collectRenderedNodes(view.toJSON()).filter((node) => {
        const style = flatten(node.props?.style)
        return (
          style.position === 'absolute' &&
          style.left === 16 &&
          style.right === 16 &&
          style.top === 0 &&
          style.height === StyleSheet.hairlineWidth
        )
      }),
    ).toHaveLength(0)
  })

  it('renders icons, values, titles, arrows, content slots, and forwards refs', async () => {
    const ref = createRef<ComponentRef<typeof View>>()
    const view = await render(
      <Collapse>
        <CollapseItem
          ref={ref}
          name="semantic"
          testID="semantic-header"
          icon="★"
          title="Semantic title"
          value="3 items"
        >
          Body text
        </CollapseItem>
      </Collapse>,
    )
    const header = screen.getByTestId('semantic-header')
    expect(header.props.accessibilityRole).toBe('button')
    expect(header.props.accessibilityLabel).toBe('Semantic title')
    expect(header.props.accessibilityState).toMatchObject({ expanded: false, disabled: false })
    expect(flatten(header.props.style)).toMatchObject({
      minHeight: 48,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
    })
    expect(ref.current).not.toBeNull()
    expect(flatten(screen.getByText('Semantic title').props.style)).toMatchObject({
      color: '#1D2129',
      fontSize: 15,
      lineHeight: 22,
    })
    expect(flatten(screen.getByText('3 items').props.style)).toMatchObject({
      color: '#4E5969',
      fontSize: 14,
      lineHeight: 20,
    })
    expect(flatten(screen.getByText('★').props.style)).toMatchObject({
      color: '#4E5969',
      fontSize: 16,
      lineHeight: 16,
    })
    expect(findArrowTransform(view.toJSON())).toBe('0deg')
    expect(flatten(header.parent?.props.style)).toMatchObject({
      alignSelf: 'stretch',
      opacity: 1,
    })
    await view.unmount()

    const { toJSON: toJSONStyled, unmount: unmountStyled } = await render(
      <Collapse defaultValue="semantic">
        <CollapseItem
          name="semantic"
          testID="styled-header"
          icon={<Icon name="InfoCircleOutlined" size={16} />}
          title="Styled title"
          value="Custom value"
          className="mx-1"
          classNames={{
            root: 'p-2',
            header: 'gap-2',
            title: 'font-semibold',
            value: 'italic',
            body: 'px-1',
            content: 'underline',
          }}
          styles={{
            root: { marginTop: 3 },
            header: { backgroundColor: '#111111' },
            leading: { width: 21 },
            title: { color: '#222222' },
            value: { color: '#444444' },
            arrow: { opacity: 0.4 },
            body: { paddingHorizontal: 17 },
            content: { color: '#333333' },
          }}
          style={{ borderRadius: 9 }}
        >
          Styled body
        </CollapseItem>
      </Collapse>,
    )
    const styledHeader = screen.getByTestId('styled-header')
    expect(styledHeader.props.className).toContain('gap-2')
    expect(flatten(styledHeader.props.style).backgroundColor).toBe('#111111')
    expect(flatten(styledHeader.parent?.props.style)).toMatchObject({
      borderRadius: 9,
      marginTop: 3,
    })
    expect(flatten(screen.getByText('Styled title').props.style).color).toBe('#222222')
    expect(flatten(screen.getByText('Custom value').props.style).color).toBe('#444444')
    expect(flatten(screen.getByText('Styled body').props.style).color).toBe('#333333')
    expect(flatten(screen.getByText('Styled body').parent?.props.style)).toMatchObject({
      paddingHorizontal: 17,
    })
    expect(findArrowTransform(toJSONStyled())).toBe('180deg')
    await unmountStyled()

    await render(
      <Collapse defaultValue="hidden-arrow">
        <CollapseItem
          name="hidden-arrow"
          testID="hidden-arrow"
          title="No arrow"
          showArrow={false}
        />
      </Collapse>,
    )
    expect(findArrowTransform(screen.getByTestId('hidden-arrow').parent)).toBeUndefined()
  })

  it('keeps first-expanded content visible in Jest without layout events and hides collapsed content', async () => {
    const view = await render(
      <Collapse>
        <CollapseItem name="first" testID="first" title="First">
          Expandable body
        </CollapseItem>
      </Collapse>,
    )
    expect(screen.queryByText('Expandable body')).toBeNull()
    await fireEvent.press(screen.getByTestId('first'))
    expect(screen.getByText('Expandable body')).toBeOnTheScreen()
    expect(screen.getByTestId('first').props.accessibilityState.expanded).toBe(true)
    await fireEvent.press(screen.getByTestId('first'))
    expect(screen.queryByText('Expandable body')).toBeNull()
    await view.unmount()
  })

  it('animates height/opacity and arrow with measured content height and retargets dynamic growth', async () => {
    const originalTiming = withTiming.getMockImplementation()
    withTiming.mockClear()
    withTiming.mockImplementation((target: number) => target)
    try {
      const view = await render(
        <Collapse>
          <CollapseItem name="first" testID="first" title="First">
            Measured body
          </CollapseItem>
        </Collapse>,
      )
      const header = screen.getByTestId('first')
      const layoutNode = findLayoutNode(header.parent)
      await fireLayout(layoutNode, 40)
      expect(withTiming).not.toHaveBeenCalled()

      await fireEvent.press(header)
      expect(withTiming).toHaveBeenCalledWith(
        40,
        expect.objectContaining({ duration: 220, easing: expect.any(Function) }),
        expect.any(Function),
      )
      expect(withTiming).toHaveBeenCalledWith(
        180,
        expect.objectContaining({ duration: 220, easing: expect.any(Function) }),
        expect.any(Function),
      )
      expect(screen.getByTestId('first').props.accessibilityState.expanded).toBe(true)
      expect(
        collectRenderedNodes(view.toJSON()).some(
          (node) =>
            flatten(node.props?.style).height === 40 && flatten(node.props?.style).opacity === 1,
        ),
      ).toBe(true)

      withTiming.mockClear()
      await fireLayout(layoutNode, 80)
      expect(withTiming).toHaveBeenCalledWith(
        80,
        expect.objectContaining({ duration: 220 }),
        expect.any(Function),
      )

      withTiming.mockClear()
      await fireEvent.press(screen.getByTestId('first'))
      expect(withTiming).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ duration: 220 }),
        expect.any(Function),
      )
      expect(withTiming).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ duration: 220 }),
        expect.any(Function),
      )
      withTiming.mockClear()
      await fireLayout(layoutNode, 160)
      expect(withTiming).not.toHaveBeenCalled()
      expect(screen.getByTestId('first').props.accessibilityState.expanded).toBe(false)
      await view.unmount()
    } finally {
      if (originalTiming) withTiming.mockImplementation(originalTiming)
    }
  })

  it('resolves reduced motion to immediate expanded content state', async () => {
    const originalTiming = withTiming.getMockImplementation()
    withTiming.mockClear()
    withTiming.mockImplementation((target: number) => target)
    try {
      const view = await render(
        <TsukiProvider theme={{ motion: { reducedMotion: 'always' } }}>
          <Collapse>
            <CollapseItem name="first" testID="first" title="First">
              Motionless body
            </CollapseItem>
          </Collapse>
        </TsukiProvider>,
      )
      const layoutNode = findLayoutNode(screen.getByTestId('first').parent)
      await fireLayout(layoutNode, 40)
      withTiming.mockClear()
      await fireEvent.press(screen.getByTestId('first'))
      expect(withTiming).not.toHaveBeenCalled()
      expect(screen.getByTestId('first').props.accessibilityState.expanded).toBe(true)
      expect(
        collectRenderedNodes(view.toJSON()).some(
          (node) =>
            flatten(node.props?.style).height === 40 && flatten(node.props?.style).opacity === 1,
        ),
      ).toBe(true)
      await view.unmount()
    } finally {
      if (originalTiming) withTiming.mockImplementation(originalTiming)
    }
  })

  it('applies Collapse theme tokens, font scaling, serialization, and slot geometry', async () => {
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
              Collapse: {
                headerMinHeight: 56,
                paddingHorizontal: 20,
                paddingVertical: 14,
                animationDuration: 300,
              },
            },
          }}
        >
          <Probe />
          <Collapse defaultValue="one">
            <CollapseItem
              name="one"
              testID="one"
              icon="★"
              title="Themed title"
              value="Themed value"
            >
              Themed body
            </CollapseItem>
          </Collapse>
        </ConfigProvider>
      </TsukiProvider>,
    )
    expect(resolved?.components.Collapse).toEqual({
      headerMinHeight: 56,
      paddingHorizontal: 20,
      paddingVertical: 14,
      titleFontSize: 22.5,
      titleLineHeight: 33,
      contentFontSize: 21,
      contentLineHeight: 30,
      iconSize: 16,
      animationDuration: 300,
    })
    expect(serializeTheme(resolved!)).toMatchObject({
      '--tsuki-collapse-header-min-height': '56px',
      '--tsuki-collapse-padding-horizontal': '20px',
      '--tsuki-collapse-padding-vertical': '14px',
      '--tsuki-collapse-title-font-size': '22.5px',
      '--tsuki-collapse-title-line-height': '33px',
      '--tsuki-collapse-content-font-size': '21px',
      '--tsuki-collapse-content-line-height': '30px',
      '--tsuki-collapse-icon-size': '16px',
      '--tsuki-collapse-animation-duration': '300ms',
    })
    const header = screen.getByTestId('one')
    expect(flatten(header.props.style)).toMatchObject({
      minHeight: 56,
      paddingHorizontal: 20,
    })
    expect(flatten(screen.getByText('Themed title').props.style)).toMatchObject({
      fontSize: 22.5,
      lineHeight: 33,
      fontFamily: 'Example Sans',
      color: '#F2F3F5',
    })
    expect(flatten(screen.getByText('Themed value').props.style)).toMatchObject({
      fontSize: 21,
      lineHeight: 30,
      color: '#A9AEB8',
    })
    expect(flatten(screen.getByText('Themed body').props.style)).toMatchObject({
      fontSize: 21,
      lineHeight: 30,
      color: '#A9AEB8',
    })
    expect(flatten(screen.getByText('Themed body').parent?.props.style)).toMatchObject({
      paddingHorizontal: 20,
      paddingVertical: 14,
    })
  })
})
