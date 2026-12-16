/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { Fragment, createRef, useEffect } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import * as Reanimated from 'react-native-reanimated'
import * as Worklets from 'react-native-worklets'
import {
  ConfigProvider,
  DatePicker,
  Picker,
  PickerGroup,
  TsukiProvider,
  serializeTheme,
  useTsukiTheme,
} from '..'
import type { PickerGroupRef, PickerRef, ResolvedTheme } from '..'

function flatten(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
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

async function press(target: Parameters<typeof fireEvent.press>[0]) {
  await fireEvent.press(target)
}

beforeEach(() => {
  jest.spyOn(Worklets, 'scheduleOnRN').mockImplementation(((callback, ...args) => {
    callback(...args)
  }) as typeof Worklets.scheduleOnRN)
  jest.spyOn(Reanimated, 'useAnimatedScrollHandler').mockImplementation(((handlers: {
      onScroll?: (event: { contentOffset: { y: number } }) => void
    }) =>
    (event: { nativeEvent?: { contentOffset?: { y: number } }; contentOffset?: { y: number } }) => {
      const contentOffset = event.nativeEvent?.contentOffset ?? event.contentOffset
      if (contentOffset) handlers.onScroll?.({ contentOffset })
    }) as unknown as typeof Reanimated.useAnimatedScrollHandler)
})

afterEach(() => {
  cleanup()
  jest.restoreAllMocks()
})

describe('PickerGroup', () => {
  it('renders one unified toolbar and tab bar with semantic colors, slots, and theme tokens', async () => {
    let resolved: ResolvedTheme | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    const view = await render(
      <TsukiProvider scheme="dark" theme={{ typography: { fontScale: 1.5 } }}>
        <ConfigProvider
          theme={{
            components: {
              PickerGroup: {
                toolbarHeight: 48,
                tabHeight: 44,
              },
            },
          }}
        >
          <Probe />
          <PickerGroup
            testID="group"
            title="Choose"
            tabs={['First', 'Second']}
            className="mx-2"
            classNames={{
              root: 'rounded-xl',
              title: 'font-bold',
              tab: 'rounded',
              activeTab: 'bg-tsuki-surface',
            }}
            styles={{ toolbar: { opacity: 0.9 }, indicator: { height: 3 } }}
          >
            <Picker columns={[[1, 2]]} />
            <Picker columns={[[3, 4]]} />
          </PickerGroup>
        </ConfigProvider>
      </TsukiProvider>,
    )
    const root = screen.getByTestId('group')
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('rounded-xl')
    expect(flatten(root.props.style).backgroundColor).toBe('#2E2E30')
    expect(screen.getAllByTestId('picker-toolbar')).toHaveLength(1)
    const toolbar = screen.getByTestId('picker-toolbar')
    expect(flatten(toolbar.props.style)).toMatchObject({
      height: 48,
      flexDirection: 'row',
      justifyContent: 'space-between',
      borderBottomWidth: StyleSheet.hairlineWidth,
      opacity: 0.9,
    })
    const title = screen.getByText('Choose')
    expect(title.props.className).toContain('font-bold')
    expect(flatten(title.props.style)).toMatchObject({
      color: '#F2F3F5',
      fontSize: 22.5,
      fontWeight: '600',
      textAlign: 'center',
    })
    expect(flatten(screen.getByText('取消').props.style)).toMatchObject({
      color: '#A9AEB8',
      fontSize: 21,
    })
    expect(flatten(screen.getByText('确定').props.style)).toMatchObject({
      color: '#3C7EFF',
      fontSize: 21,
    })

    const tabs = screen.getAllByRole('tab')
    expect(tabs).toHaveLength(2)
    expect(tabs[0].props.accessibilityState).toEqual({ selected: true })
    expect(tabs[1].props.accessibilityState).toEqual({ selected: false })
    expect(tabs[0].props.className).toContain('rounded')
    expect(tabs[0].props.className).toContain('bg-tsuki-surface')
    expect(flatten(screen.getByText('First').props.style)).toMatchObject({
      color: '#3C7EFF',
      fontSize: 21,
      fontWeight: '600',
    })
    expect(flatten(screen.getByText('Second').props.style)).toMatchObject({
      color: '#A9AEB8',
      fontSize: 21,
      fontWeight: '400',
    })
    expect(flatten(screen.getByTestId('picker-group-tabs').props.style).height).toBe(44)
    const utils = collectRenderedNodes(view.toJSON())
    expect(
      utils.some(
        (node) =>
          flatten(node.props?.style).height === 3 &&
          flatten(node.props?.style).backgroundColor === '#3C7EFF',
      ),
    ).toBe(true)

    const variables = serializeTheme(resolved!)
    expect(variables).toMatchObject({
      '--tsuki-pickergroup-toolbar-height': '48px',
      '--tsuki-pickergroup-tab-height': '44px',
      '--tsuki-pickergroup-title-font-size': '22.5px',
      '--tsuki-pickergroup-action-font-size': '21px',
      '--tsuki-pickergroup-tab-font-size': '21px',
    })
    await view.unmount()
  })

  it('supports uncontrolled and controlled active tabs, tab presses, showToolbar=false, and safe empty states', async () => {
    const onChange = jest.fn()
    const view = await render(
      <PickerGroup testID="tabs" tabs={['A', 'B', 'C']} defaultActiveTab={9} onChange={onChange}>
        <Picker columns={[[1, 2]]} />
      </PickerGroup>,
    )
    expect(screen.getAllByRole('tab')[2].props.accessibilityState).toEqual({ selected: true })
    await press(screen.getAllByRole('tab')[0])
    expect(onChange).toHaveBeenLastCalledWith(0)
    expect(screen.getAllByRole('tab')[0].props.accessibilityState).toEqual({ selected: true })
    expect(screen.getAllByRole('tab')[2].props.accessibilityState).toEqual({ selected: false })
    await view.unmount()

    const controlledChange = jest.fn()
    const utils = await render(
      <PickerGroup tabs={['A', 'B']} activeTab={0} onChange={controlledChange} showToolbar={false}>
        <Picker columns={[[1]]} />
        <Picker columns={[[2]]} />
      </PickerGroup>,
    )
    expect(screen.queryByTestId('picker-toolbar')).toBeNull()
    expect(screen.getAllByRole('tab')).toHaveLength(2)
    await press(screen.getAllByRole('tab')[1])
    expect(controlledChange).toHaveBeenCalledWith(1)
    expect(screen.getAllByRole('tab')[0].props.accessibilityState).toEqual({ selected: true })
    await utils.rerender(
      <PickerGroup tabs={['A', 'B']} activeTab={1} onChange={controlledChange} showToolbar={false}>
        <Picker columns={[[1]]} />
        <Picker columns={[[2]]} />
      </PickerGroup>,
    )
    expect(screen.getAllByRole('tab')[1].props.accessibilityState).toEqual({ selected: true })
    await view.unmount()

    const { unmount: unmountEmpty } = await render(<PickerGroup tabs={['A', 'B']} />)
    expect(screen.getAllByRole('tab')).toHaveLength(2)
    await press(screen.getByTestId('picker-confirm'))
    expect(screen.getByTestId('picker-group-content')).toBeTruthy()
    await unmountEmpty()
  })

  it('injects showToolbar=false, merges child refs, keeps panes mounted, and preserves selections across tabs', async () => {
    const firstRef = createRef<PickerRef>()
    const onChange = jest.fn()
    const utils = await render(
      <PickerGroup tabs={['First', 'Second']} onCancel={jest.fn()}>
        <Picker
          ref={firstRef}
          columns={[
            [
              { label: 'One', value: 'one' },
              { label: 'Two', value: 'two' },
            ],
          ]}
          defaultValue={['one']}
          onChange={onChange}
        />
        <Picker columns={[[1, 2]]} defaultValue={[2]} />
      </PickerGroup>,
    )
    expect(screen.getAllByTestId('picker-toolbar')).toHaveLength(1)
    expect(firstRef.current).not.toBeNull()
    expect(firstRef.current?.getSelectedValues()).toEqual(['one'])
    const panes = screen.getByTestId('picker-group-content').children
    expect(panes).toHaveLength(2)
    expect(screen.getByTestId('picker-group-pane-0', { includeHiddenElements: true })).toBeTruthy()
    expect(screen.getByTestId('picker-group-pane-1', { includeHiddenElements: true })).toBeTruthy()
    expect(
      screen.getByTestId('picker-group-pane-1', { includeHiddenElements: true }).props
        .pointerEvents,
    ).toBe('none')
    expect(
      screen.getByTestId('picker-group-pane-1', { includeHiddenElements: true }).props
        .accessibilityElementsHidden,
    ).toBe(true)

    // Only the active pane is visible to default queries.
    await press(screen.getByTestId('picker-item-0-1'))
    expect(onChange).toHaveBeenCalledWith(['two'], [expect.objectContaining({ value: 'two' })])
    expect(firstRef.current?.getSelectedValues()).toEqual(['two'])

    await press(screen.getAllByRole('tab')[1])
    expect(screen.getAllByRole('tab')[1].props.accessibilityState).toEqual({ selected: true })
    expect(screen.queryByText('Two')).toBeNull()
    await press(screen.getAllByRole('tab')[0])
    expect(screen.getByTestId('picker-item-0-1').props.accessibilityState.selected).toBe(true)
    await utils.unmount()
  })

  it('keeps custom child wrapper panes mounted across switches and preserves external child refs', async () => {
    const mounts = jest.fn()
    const unmounts = jest.fn()
    function Child({ value }: { value: string }) {
      useEffect(() => {
        mounts(value)
        return () => unmounts(value)
      }, [value])
      return <Picker columns={[[value]]} />
    }
    const utils = await render(
      <PickerGroup tabs={['A', 'B']}>
        <Fragment>
          <Child value="a" />
          <Child value="b" />
        </Fragment>
      </PickerGroup>,
    )
    expect(mounts).toHaveBeenCalledWith('a')
    expect(mounts).toHaveBeenCalledWith('b')
    await press(screen.getAllByRole('tab')[1])
    await press(screen.getAllByRole('tab')[0])
    expect(unmounts).not.toHaveBeenCalled()
    await utils.unmount()
  })

  it('advances with nextStepText before confirming all selections and exposes imperative flow', async () => {
    const onChange = jest.fn()
    const onConfirm = jest.fn()
    const firstConfirm = jest.fn()
    const secondConfirm = jest.fn()
    const groupRef = createRef<PickerGroupRef>()
    await render(
      <PickerGroup
        ref={groupRef}
        tabs={['First', 'Second']}
        nextStepText="下一步"
        onChange={onChange}
        onConfirm={onConfirm}
      >
        <Picker
          columns={[
            [
              { label: 'One', value: 'one' },
              { label: 'Two', value: 'two' },
            ],
          ]}
          defaultValue={['one']}
          onConfirm={firstConfirm}
        />
        <Picker columns={[[1, 2]]} defaultValue={[2]} onConfirm={secondConfirm} />
      </PickerGroup>,
    )
    expect(screen.getByText('下一步')).toBeOnTheScreen()
    expect(screen.queryByText('确定')).toBeNull()
    await press(screen.getByTestId('picker-confirm'))
    expect(onChange).toHaveBeenLastCalledWith(1)
    expect(screen.getAllByRole('tab')[1].props.accessibilityState).toEqual({ selected: true })
    expect(onConfirm).not.toHaveBeenCalled()
    expect(firstConfirm).not.toHaveBeenCalled()
    expect(secondConfirm).not.toHaveBeenCalled()
    expect(screen.getByText('确定')).toBeOnTheScreen()
    expect(screen.queryByText('下一步')).toBeNull()

    await press(screen.getByTestId('picker-confirm'))
    expect(firstConfirm).toHaveBeenCalledTimes(1)
    expect(secondConfirm).toHaveBeenCalledTimes(1)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onConfirm).toHaveBeenCalledWith([
      { values: ['one'], options: [expect.objectContaining({ value: 'one' })] },
      { values: [2], options: [expect.objectContaining({ value: 2 })] },
    ])

    onConfirm.mockClear()
    expect(groupRef.current).not.toBeNull()
    await press(screen.getByTestId('picker-group-tab-0'))
    expect(screen.getAllByRole('tab')[0].props.accessibilityState).toEqual({ selected: true })
    await act(async () => {
      groupRef.current?.confirm()
    })
    expect(screen.getAllByRole('tab')[1].props.accessibilityState).toEqual({ selected: true })
    expect(onConfirm).not.toHaveBeenCalled()
    await act(async () => {
      groupRef.current?.confirm()
    })
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('supports ref confirm/cancel/getSelectedValues/getSelectedOptions with DatePicker steps and fallbacks', async () => {
    const onConfirm = jest.fn()
    const onCancel = jest.fn()
    const childCancel = jest.fn()
    const groupRef = createRef<PickerGroupRef>()
    const view = await render(
      <PickerGroup
        ref={groupRef}
        tabs={['Date', 'Count']}
        onConfirm={onConfirm}
        onCancel={onCancel}
      >
        <DatePicker mode="date" defaultValue={new Date(2026, 8, 13)} onCancel={childCancel} />
        <Picker columns={[[10, 20, 30]]} defaultValue={[20]} />
      </PickerGroup>,
    )
    expect(groupRef.current?.getSelectedValues()).toEqual([[2026, 9, 13], [20]])
    const options = groupRef.current?.getSelectedOptions()
    expect(options).toHaveLength(2)
    expect(options?.[0]).toHaveLength(3)
    expect(options?.[1]?.[0]).toMatchObject({ value: 20 })

    groupRef.current?.confirm()
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onConfirm).toHaveBeenCalledWith([
      expect.objectContaining({ values: [2026, 9, 13] }),
      expect.objectContaining({ values: [20] }),
    ])

    await press(screen.getByTestId('picker-cancel'))
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(childCancel).not.toHaveBeenCalled()
    groupRef.current?.cancel()
    expect(onCancel).toHaveBeenCalledTimes(2)
    await view.unmount()

    const nextStepConfirm = jest.fn()
    const nextStepRef = createRef<PickerGroupRef>()
    const nextStepOnChange = jest.fn()
    const utils = await render(
      <PickerGroup
        ref={nextStepRef}
        tabs={['A', 'B']}
        nextStepText="Next"
        onChange={nextStepOnChange}
        onConfirm={nextStepConfirm}
      >
        <Picker columns={[[1]]} />
        <Picker columns={[[2]]} />
      </PickerGroup>,
    )
    await act(async () => {
      nextStepRef.current?.confirm()
    })
    expect(nextStepOnChange).toHaveBeenCalledWith(1)
    expect(nextStepConfirm).not.toHaveBeenCalled()
    await act(async () => {
      nextStepRef.current?.confirm()
    })
    expect(nextStepConfirm).toHaveBeenCalledWith([
      { values: [1], options: [expect.objectContaining({ value: 1 })] },
      { values: [2], options: [expect.objectContaining({ value: 2 })] },
    ])
    await utils.unmount()
  })

  it('handles mismatched tabs/children, conditional placeholders, and removed child refs safely', async () => {
    const onConfirm = jest.fn()
    const groupRef = createRef<PickerGroupRef>()
    const utils = await render(
      <PickerGroup ref={groupRef} tabs={['A', 'B', 'C']} onConfirm={onConfirm}>
        <Fragment>
          {null}
          <Picker columns={[[{ label: 'two', value: 'two' }]]} />
        </Fragment>
      </PickerGroup>,
    )
    expect(groupRef.current?.getSelectedValues()).toEqual([[], ['two'], []])
    groupRef.current?.confirm()
    expect(onConfirm).toHaveBeenCalledWith([
      { values: [], options: [] },
      expect.objectContaining({ values: ['two'] }),
      { values: [], options: [] },
    ])

    await utils.rerender(
      <PickerGroup ref={groupRef} tabs={['A', 'B']} onConfirm={onConfirm}>
        <Picker columns={[[{ label: 'one', value: 'one' }]]} />
        <Picker columns={[[{ label: 'two', value: 'two' }]]} />
      </PickerGroup>,
    )
    await utils.rerender(
      <PickerGroup ref={groupRef} tabs={['A', 'B']} onConfirm={onConfirm}>
        <Picker columns={[[{ label: 'one', value: 'one' }]]} />
      </PickerGroup>,
    )
    onConfirm.mockClear()
    groupRef.current?.confirm()
    expect(onConfirm).toHaveBeenCalledWith([
      expect.objectContaining({ values: ['one'] }),
      { values: [], options: [] },
    ])
    await utils.unmount()
  })

  it('keeps picker item callbacks current and uses semantic feedback-free layout', async () => {
    const onChange = jest.fn()
    const onConfirm = jest.fn()
    const utils = await render(
      <PickerGroup tabs={['First', 'Second']} onConfirm={onConfirm}>
        <Picker
          columns={[
            [
              { label: 'One', value: 'one' },
              { label: 'Latest', value: 'latest' },
            ],
          ]}
          onChange={onChange}
        />
        <Picker columns={[[1, 2]]} />
      </PickerGroup>,
    )
    await press(screen.getByTestId('picker-item-0-1'))
    expect(onChange).toHaveBeenCalledWith(
      ['latest'],
      [expect.objectContaining({ value: 'latest' })],
    )
    await press(screen.getByTestId('picker-confirm'))
    expect(onConfirm).toHaveBeenCalledWith([
      expect.objectContaining({ values: ['latest'] }),
      expect.objectContaining({ values: [1] }),
    ])
    await utils.unmount()
  })
})
