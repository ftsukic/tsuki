import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { cleanup, render, screen } from '@testing-library/react-native'
import type { View } from 'react-native'
import { StyleSheet, Text as NativeText } from 'react-native'
import { Col, Row, TsukiProvider } from '..'

function flatten(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
}

afterEach(() => {
  cleanup()
})

describe('Layout Row and Col', () => {
  it('renders 24-column percentage spans, flexible columns, and span=0 removal', async () => {
    const rowRef = createRef<ComponentRef<typeof View>>()
    const colRef = createRef<ComponentRef<typeof View>>()
    const view = await render(
      <TsukiProvider>
        <Row ref={rowRef} testID="row">
          <Col ref={colRef} testID="col-12" span={12}>
            Half
          </Col>
          <Col testID="col-8" span={8} />
          <Col testID="col-6" span={6} />
          <Col testID="col-flex" />
          <Col testID="col-clamped" span={30} />
          <Col testID="col-zero" span={0} />
          <Col testID="col-negative" span={-4} />
        </Row>
      </TsukiProvider>,
    )
    expect(rowRef.current).not.toBeNull()
    expect(colRef.current).not.toBeNull()
    expect(flatten(screen.getByTestId('col-12').props.style)).toMatchObject({
      width: '50%',
      flexShrink: 0,
      marginLeft: '0%',
    })
    expect(flatten(screen.getByTestId('col-8').props.style)).toMatchObject({
      width: `${(8 / 24) * 100}%`,
    })
    expect(flatten(screen.getByTestId('col-6').props.style)).toMatchObject({
      width: '25%',
    })
    expect(flatten(screen.getByTestId('col-flex').props.style)).toMatchObject({
      flex: 1,
      minWidth: 0,
    })
    expect(flatten(screen.getByTestId('col-flex').props.style).width).toBeUndefined()
    expect(flatten(screen.getByTestId('col-clamped').props.style).width).toBe('100%')
    expect(screen.queryByTestId('col-zero')).toBeNull()
    expect(screen.queryByTestId('col-negative')).toBeNull()
    expect(screen.getByText('Half')).toBeOnTheScreen()
    expect(screen.getByTestId('col-12-content').props.className).toBeUndefined()
    const nodes = JSON.parse(JSON.stringify(view.toJSON()))
    expect(nodes).toBeTruthy()
  })

  it('applies horizontal and vertical gutters with negative row margins and col padding', async () => {
    await render(
      <TsukiProvider>
        <Row testID="single" gutter={12}>
          <Col testID="single-col" span={8} />
        </Row>
        <Row testID="pair" gutter={[12, 16]}>
          <Col testID="pair-col" span={8} />
        </Row>
        <Row testID="clamped" gutter={[-4, Number.NaN]}>
          <Col testID="clamped-col" span={8} />
        </Row>
        <Row testID="infinite" gutter={Number.POSITIVE_INFINITY}>
          <Col testID="infinite-col" span={8} />
        </Row>
      </TsukiProvider>,
    )
    expect(flatten(screen.getByTestId('single').props.style)).toMatchObject({
      marginHorizontal: -6,
    })
    expect(flatten(screen.getByTestId('single').props.style).marginVertical).toBeUndefined()
    expect(flatten(screen.getByTestId('single-col').props.style)).toMatchObject({
      paddingHorizontal: 6,
    })
    expect(flatten(screen.getByTestId('single-col').props.style).paddingVertical).toBeUndefined()

    expect(flatten(screen.getByTestId('pair').props.style)).toMatchObject({
      marginHorizontal: -6,
      marginVertical: -8,
    })
    expect(flatten(screen.getByTestId('pair-col').props.style)).toMatchObject({
      paddingHorizontal: 6,
      paddingVertical: 8,
    })

    expect(flatten(screen.getByTestId('clamped').props.style).marginHorizontal).toBeUndefined()
    expect(flatten(screen.getByTestId('clamped').props.style).marginVertical).toBeUndefined()
    expect(flatten(screen.getByTestId('clamped-col').props.style).paddingHorizontal).toBeUndefined()
    expect(flatten(screen.getByTestId('clamped-col').props.style).paddingVertical).toBeUndefined()
    expect(flatten(screen.getByTestId('infinite').props.style).marginHorizontal).toBeUndefined()
  })

  it('supports offsets, row wrap/justify/align defaults and overrides', async () => {
    const view = await render(
      <TsukiProvider>
        <Row testID="default-row">
          <Col testID="offset-col" span={6} offset={6} />
          <Col testID="offset-clamped" span={6} offset={40} />
          <Col testID="offset-negative" span={6} offset={-2} />
          <Col testID="offset-nan" span={6} offset={Number.NaN} />
        </Row>
        <Row
          testID="custom-row"
          wrap={false}
          justify="space-between"
          align="center"
          style={{ padding: 2 }}
        >
          <Col span={6} />
        </Row>
      </TsukiProvider>,
    )
    expect(flatten(screen.getByTestId('offset-col').props.style).marginLeft).toBe('25%')
    expect(flatten(screen.getByTestId('offset-clamped').props.style).marginLeft).toBe('100%')
    expect(flatten(screen.getByTestId('offset-negative').props.style).marginLeft).toBe('0%')
    expect(flatten(screen.getByTestId('offset-nan').props.style).marginLeft).toBe('0%')

    expect(flatten(screen.getByTestId('default-row').props.style)).toMatchObject({
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-start',
      alignItems: 'stretch',
    })
    expect(flatten(screen.getByTestId('custom-row').props.style)).toMatchObject({
      flexDirection: 'row',
      flexWrap: 'nowrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 2,
    })
    const customCol = screen.getByTestId('custom-row').children[0]
    expect(customCol).toBeTruthy()
    expect(view.toJSON()).toBeTruthy()
  })

  it('renders safe text content and applies classNames/styles slots', async () => {
    const view = await render(
      <TsukiProvider>
        <Row
          testID="row"
          className="mx-2"
          classNames={{ root: 'row-slot' }}
          styles={{ root: { opacity: 0.9 } }}
          style={{ opacity: 0.8 }}
        >
          <Col
            testID="col"
            span={12}
            className="my-1"
            classNames={{ root: 'col-root', content: 'col-content' }}
            styles={{
              root: { marginTop: 2 },
              content: { padding: 4 },
            }}
            style={{ marginBottom: 3 }}
          >
            <NativeText>Custom node</NativeText>
          </Col>
          <Col testID="text-col" span={12}>
            {'Safely '}
            {2}
          </Col>
        </Row>
      </TsukiProvider>,
    )
    const row = screen.getByTestId('row')
    expect(row.props.className).toContain('mx-2')
    expect(row.props.className).toContain('row-slot')
    expect(flatten(row.props.style)).toMatchObject({ opacity: 0.8 })
    const col = screen.getByTestId('col')
    expect(col.props.className).toContain('my-1')
    expect(col.props.className).toContain('col-root')
    expect(flatten(col.props.style)).toMatchObject({ marginTop: 2, marginBottom: 3 })
    const content = screen.getByTestId('col-content')
    expect(content.props.className).toContain('col-content')
    expect(flatten(content.props.style)).toMatchObject({
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      padding: 4,
    })
    expect(screen.getByText('Custom node')).toBeOnTheScreen()
    expect(screen.getByText('Safely 2')).toBeOnTheScreen()
    expect(view.toJSON()).toBeTruthy()
  })
})
