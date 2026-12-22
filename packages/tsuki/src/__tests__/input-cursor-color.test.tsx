import { render, screen } from '@testing-library/react-native'
import { ConfigProvider, Input, SearchBar, TsukiProvider } from '..'
import { Platform } from 'react-native'
import { getTextSelectionColor } from '../style/selection-color'

const originalPlatformDescriptor = Object.getOwnPropertyDescriptor(Platform, 'OS')

function setPlatform(os: string) {
  Object.defineProperty(Platform, 'OS', {
    configurable: true,
    enumerable: true,
    writable: true,
    value: os,
  })
}

describe('Input and SearchBar cursor colors', () => {
  beforeEach(() => {
    setPlatform('android')
  })
  afterEach(() => {
    if (originalPlatformDescriptor)
      Object.defineProperty(Platform, 'OS', originalPlatformDescriptor)
  })
  it('uses the primary color for cursor and handles and a translucent selection on Android', async () => {
    await render(
      <TsukiProvider scheme="dark">
        <Input testID="input" />
        <SearchBar testID="search" />
      </TsukiProvider>,
    )

    for (const testID of ['input', 'search']) {
      expect(screen.getByTestId(testID).props).toMatchObject({
        cursorColor: '#3C7EFF',
        selectionColor: 'rgba(60, 126, 255, 0.25)',
        selectionHandleColor: '#3C7EFF',
      })
    }
  })

  it('uses a custom TsukiProvider primary color for both fields', async () => {
    await render(
      <TsukiProvider scheme="light" theme={{ semantic: { colorPrimary: '#A12345' } }}>
        <Input testID="input" />
        <SearchBar testID="search" />
      </TsukiProvider>,
    )

    for (const testID of ['input', 'search']) {
      expect(screen.getByTestId(testID).props).toMatchObject({
        cursorColor: '#A12345',
        selectionColor: 'rgba(161, 35, 69, 0.25)',
        selectionHandleColor: '#A12345',
      })
    }
  })

  it('uses a custom ConfigProvider primary color for both fields', async () => {
    await render(
      <ConfigProvider theme={{ semantic: { colorPrimary: '#B23456' } }}>
        <Input testID="input" />
        <SearchBar testID="search" />
      </ConfigProvider>,
    )

    for (const testID of ['input', 'search']) {
      expect(screen.getByTestId(testID).props).toMatchObject({
        cursorColor: '#B23456',
        selectionColor: 'rgba(178, 52, 86, 0.25)',
        selectionHandleColor: '#B23456',
      })
    }
  })

  it('uses a solid primary cursor and translucent selection on HarmonyOS', async () => {
    setPlatform('harmony')
    await render(
      <TsukiProvider scheme="light" theme={{ semantic: { colorPrimary: '#A12345' } }}>
        <Input testID="harmony-input" />
        <Input testID="harmony-multiline" multiline />
        <SearchBar testID="harmony-search" />
        <Input
          testID="harmony-explicit-input"
          cursorColor="#112233"
          selectionColor="#223344"
          selectionHandleColor="#334455"
        />
        <SearchBar
          testID="harmony-explicit-search"
          cursorColor="#445566"
          selectionColor="#556677"
          selectionHandleColor="#667788"
        />
      </TsukiProvider>,
    )

    for (const testID of ['harmony-input', 'harmony-multiline', 'harmony-search']) {
      expect(screen.getByTestId(testID).props).toMatchObject({
        cursorColor: '#A12345',
        selectionColor: 'rgba(161, 35, 69, 0.25)',
      })
      expect(screen.getByTestId(testID).props.selectionHandleColor).toBeUndefined()
    }

    expect(screen.getByTestId('harmony-explicit-input').props).toMatchObject({
      cursorColor: '#112233',
      selectionColor: '#223344',
      selectionHandleColor: '#334455',
    })
    expect(screen.getByTestId('harmony-explicit-search').props).toMatchObject({
      cursorColor: '#445566',
      selectionColor: '#556677',
      selectionHandleColor: '#667788',
    })
  })

  it('preserves explicit cursor, selection, and selection handle colors', async () => {
    await render(
      <TsukiProvider scheme="light" theme={{ semantic: { colorPrimary: '#A12345' } }}>
        <Input
          testID="input"
          cursorColor="#112233"
          selectionColor="#223344"
          selectionHandleColor="#556677"
        />
        <SearchBar
          testID="search"
          cursorColor="#334455"
          selectionColor="#445566"
          selectionHandleColor="#778899"
        />
      </TsukiProvider>,
    )

    expect(screen.getByTestId('input').props).toMatchObject({
      cursorColor: '#112233',
      selectionColor: '#223344',
      selectionHandleColor: '#556677',
    })
    expect(screen.getByTestId('search').props).toMatchObject({
      cursorColor: '#334455',
      selectionColor: '#445566',
      selectionHandleColor: '#778899',
    })
  })

  it('keeps solid primary selection colors and omits Android-only props on iOS', async () => {
    setPlatform('ios')
    await render(
      <TsukiProvider scheme="dark">
        <Input testID="input" />
        <SearchBar testID="search" />
        <Input testID="ios-explicit" selectionColor="#223344" />
      </TsukiProvider>,
    )

    for (const testID of ['input', 'search']) {
      const props = screen.getByTestId(testID).props
      expect(props.selectionColor).toBe('#3C7EFF')
      expect(props.cursorColor).toBeUndefined()
      expect(props.selectionHandleColor).toBeUndefined()
    }
    expect(screen.getByTestId('ios-explicit').props.selectionColor).toBe('#223344')
  })
})

describe('getTextSelectionColor', () => {
  it('converts hex and rgb colors to translucent rgba values', () => {
    expect(getTextSelectionColor('#165DFF')).toBe('rgba(22, 93, 255, 0.25)')
    expect(getTextSelectionColor('#3C7EFF')).toBe('rgba(60, 126, 255, 0.25)')
    expect(getTextSelectionColor('#A12345')).toBe('rgba(161, 35, 69, 0.25)')
    expect(getTextSelectionColor('#fff')).toBe('rgba(255, 255, 255, 0.25)')
    expect(getTextSelectionColor('#A12345CC')).toBe('rgba(161, 35, 69, 0.25)')
    expect(getTextSelectionColor('#A12345', 0.4)).toBe('rgba(161, 35, 69, 0.4)')
    expect(getTextSelectionColor('rgb(12, 34, 56)')).toBe('rgba(12, 34, 56, 0.25)')
    expect(getTextSelectionColor('rgba(12, 34, 56, 0.8)', 0.5)).toBe('rgba(12, 34, 56, 0.5)')
  })

  it('returns unsupported or invalid colors unchanged', () => {
    expect(getTextSelectionColor('not-a-color')).toBe('not-a-color')
    expect(getTextSelectionColor('#12345')).toBe('#12345')
    expect(getTextSelectionColor('rgb(300, 0, 0)')).toBe('rgb(300, 0, 0)')
    expect(getTextSelectionColor('rgba(12, 34, 56, 1.2)')).toBe('rgba(12, 34, 56, 1.2)')
    expect(getTextSelectionColor('')).toBe('')
  })
})
