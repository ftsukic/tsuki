/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { TsukiProvider } from '@ftsukic/tsuki'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import FixtureExplorer from '../components/fixture-explorer'

const mockPush = jest.fn()

jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }), { virtual: true })
jest.mock('../fixtures/catalog', () => {
  const React = jest.requireActual('react')
  const { Text } = jest.requireActual('react-native')
  const FirstOverview = () => React.createElement(Text, null, 'Button overview')
  const SecondOverview = () => React.createElement(Text, null, 'Cell overview')

  return {
    componentCatalog: [
      {
        Component: FirstOverview,
        component: 'button',
        description: 'Button overview description',
        version: 'v2',
        category: '基础组件',
        id: 'button-v2',
        title: 'Button 按钮',
      },
      {
        Component: SecondOverview,
        component: 'cell',
        description: 'Cell overview description',
        version: 'v2',
        category: '表单组件',
        id: 'cell-v2',
        title: 'Cell 单元格',
      },
    ],
  }
})

function renderExplorer() {
  return render(
    <SafeAreaProvider>
      <TsukiProvider>
        <FixtureExplorer />
      </TsukiProvider>
    </SafeAreaProvider>,
  )
}

describe('FixtureExplorer component navigation', () => {
  afterEach(async () => {
    await cleanup()
    mockPush.mockClear()
  })

  it('opens component routes from the catalog', async () => {
    await renderExplorer()
    expect(screen.getByText('组件库')).toBeTruthy()
    expect(screen.getByText('Button 按钮')).toBeTruthy()
    expect(screen.getByText('Cell 单元格')).toBeTruthy()
    await fireEvent.press(screen.getByText('Cell 单元格'))
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/components/[id]',
      params: { id: 'cell-v2' },
    })
  })

  it('filters by category and preserves its heading', async () => {
    await renderExplorer()
    await fireEvent.changeText(screen.getByLabelText('搜索组件'), '表单组件')
    expect(screen.getByText('表单组件')).toBeTruthy()
    expect(screen.getByText('Cell 单元格')).toBeTruthy()
    expect(screen.queryByText('Button 按钮')).toBeNull()
  })

  it('matches English names, Chinese names, descriptions, and empty states', async () => {
    await renderExplorer()
    await fireEvent.changeText(screen.getByLabelText('搜索组件'), 'Cell')
    expect(screen.getByText('Cell 单元格')).toBeTruthy()
    expect(screen.queryByText('Button 按钮')).toBeNull()
    await fireEvent.changeText(screen.getByLabelText('搜索组件'), '按钮')
    expect(screen.getByText('Button 按钮')).toBeTruthy()
    expect(screen.queryByText('Cell 单元格')).toBeNull()
    await fireEvent.changeText(screen.getByLabelText('搜索组件'), 'description')
    expect(screen.getByText('Button 按钮')).toBeTruthy()
    expect(screen.getByText('Cell 单元格')).toBeTruthy()
    await fireEvent.changeText(screen.getByLabelText('搜索组件'), 'missing')
    expect(screen.getByText('没有找到组件，试试其他名称或功能关键词。')).toBeTruthy()
  })
})
