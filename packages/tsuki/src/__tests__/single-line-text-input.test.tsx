import { render, screen } from '@testing-library/react-native'
import { StyleSheet, Platform, TextInput } from 'react-native'
import { Input, SearchBar, TsukiProvider } from '..'
import { getSingleLineTextInputStyle } from '../style/single-line-text-input'

const originalPlatformDescriptor = Object.getOwnPropertyDescriptor(Platform, 'OS')

function setPlatform(os: string) {
  Object.defineProperty(Platform, 'OS', {
    configurable: true,
    enumerable: originalPlatformDescriptor?.enumerable ?? true,
    writable: true,
    value: os,
  })
}

afterEach(() => {
  if (originalPlatformDescriptor) {
    Object.defineProperty(Platform, 'OS', originalPlatformDescriptor)
  }
})

describe('single-line TextInput alignment', () => {
  beforeEach(() => setPlatform('ios'))

  it('inherits theme allowFontScaling and keeps per-input overrides', async () => {
    await render(
      <TsukiProvider theme={{ typography: { allowFontScaling: false } }}>
        <Input testID="theme-input" />
        <Input testID="override-input" allowFontScaling />
        <SearchBar testID="theme-search" />
        <SearchBar testID="override-search" allowFontScaling />
      </TsukiProvider>,
    )

    expect(screen.getByTestId('theme-input').props.allowFontScaling).toBe(false)
    expect(screen.getByTestId('override-input').props.allowFontScaling).toBe(true)
    expect(screen.getByTestId('theme-search').props.allowFontScaling).toBe(false)
    expect(screen.getByTestId('override-search').props.allowFontScaling).toBe(true)
  })

  it('centers Input and SearchBar text and applies native vertical defaults', async () => {
    await render(
      <>
        <Input testID="input" underlineColorAndroid="transparent" />
        <SearchBar testID="search" underlineColorAndroid="transparent" />
      </>,
    )

    for (const field of [screen.getByTestId('input'), screen.getByTestId('search')]) {
      expect(field.props.allowFontScaling).toBeUndefined()
      expect(field.props.textAlignVertical).toBeUndefined()
      expect(field.props.includeFontPadding).toBeUndefined()
      expect(StyleSheet.flatten(field.props.style)).toMatchObject({
        height: '100%',
        lineHeight: undefined,
        paddingTop: 0,
        paddingBottom: 0,
      })
      expect(field.props.nativeID).toBe('ime-text-input-mock')
      expect(field.props.underlineColorAndroid).toBeUndefined()
    }
  })

  it('preserves explicit font styles while normalizing native layout styles', async () => {
    await render(
      <>
        <Input
          testID="input"
          classNames={{ input: 'text-base leading-6' }}
          styles={{ input: { fontSize: 16, lineHeight: 24, color: '#123456' } }}
        />
        <SearchBar
          testID="search"
          classNames={{ input: 'text-base leading-6' }}
          styles={{ input: { fontSize: 16, lineHeight: 24, color: '#123456' } }}
        />
      </>,
    )

    for (const field of [screen.getByTestId('input'), screen.getByTestId('search')]) {
      const style = StyleSheet.flatten(field.props.style)
      expect(style).toMatchObject({
        fontSize: 16,
        color: '#123456',
        height: '100%',
        lineHeight: undefined,
        paddingTop: 0,
        paddingBottom: 0,
      })
      expect(field.props.className).toBeUndefined()
      expect(field.props.nativeID).toBe('ime-text-input-mock')
      expect(style.lineHeight).toBeUndefined()
    }
  })

  it('keeps fallback iOS TextInput styles free of vertical padding compensation', () => {
    const style = StyleSheet.flatten(
      getSingleLineTextInputStyle({ fontSize: 16, paddingBottom: 9, lineHeight: 24 }, 16, 44),
    )
    expect(style).toMatchObject({ height: 44, lineHeight: 20, paddingTop: 0, paddingBottom: 0 })
    expect(style.paddingBottom).not.toBe((16 * 2) / 5)
  })

  it('normalizes vertical and horizontal padding when a shorthand is supplied', async () => {
    await render(
      <Input
        testID="padded-input"
        styles={{ input: { padding: 0, paddingHorizontal: 8, paddingLeft: 4, lineHeight: 30 } }}
      />,
    )

    const style = StyleSheet.flatten(screen.getByTestId('padded-input').props.style)
    expect(style).toMatchObject({
      paddingTop: 0,
      paddingBottom: 0,
      paddingHorizontal: 8,
      paddingLeft: 4,
      paddingRight: 8,
    })
    expect(style.padding).toBeUndefined()
    expect(style.lineHeight).toBeUndefined()
  })

  it('renders unbordered Input as a transparent, natural-height inline control', async () => {
    await render(
      <>
        <Input testID="inline-input" bordered={false} error="Invalid" />
        <Input testID="bordered-input" />
      </>,
    )

    const inlineRoot = screen.getByTestId('inline-input').parent
    expect(inlineRoot?.props.className).toContain('w-full flex-row items-center bg-transparent')
    for (const className of [
      'border',
      'border-tsuki-border',
      'border-tsuki-danger',
      'rounded-tsuki-input',
      'bg-tsuki-surface',
      'px-3',
      'h-tsuki-input',
      'min-h-tsuki-input',
      'py-2',
    ]) {
      expect(inlineRoot?.props.className).not.toContain(className)
    }
    expect(screen.getByTestId('inline-input').props.className).toBeUndefined()
    expect(StyleSheet.flatten(screen.getByTestId('inline-input').props.style)).toMatchObject({
      minHeight: 24,
      paddingTop: 0,
      paddingBottom: 0,
    })
    expect(
      StyleSheet.flatten(screen.getByTestId('inline-input').props.style).height,
    ).toBeUndefined()
    expect(screen.getByTestId('bordered-input').parent?.props.className).toContain(
      'border-tsuki-border',
    )
    expect(screen.getByTestId('bordered-input').props.className).toBeUndefined()
    expect(StyleSheet.flatten(screen.getByTestId('bordered-input').props.style).height).toBe('100%')
  })

  it('preserves multiline alignment and lineHeight', async () => {
    setPlatform('android')
    await render(
      <Input testID="multiline" multiline styles={{ input: { fontSize: 16, lineHeight: 24 } }} />,
    )

    const field = screen.getByTestId('multiline')
    expect(field.props.textAlignVertical).toBe('top')
    expect(field.props.includeFontPadding).toBeUndefined()
    expect(StyleSheet.flatten(field.props.style)).toMatchObject({ fontSize: 16, lineHeight: 24 })
  })

  it('uses native TextInput on Harmony and keeps multiline native everywhere', async () => {
    setPlatform('harmony')
    await render(
      <>
        <Input testID="harmony-input" underlineColorAndroid="transparent" />
        <Input
          testID="harmony-custom-input"
          placeholderTextColor="#123456"
          classNames={{ input: 'placeholder:text-rose-500' }}
        />
        <Input testID="harmony-inline-input" bordered={false} />
        <Input testID="harmony-multiline" multiline />
        <SearchBar testID="harmony-search" align="center" />
        <SearchBar
          testID="harmony-custom-search"
          placeholderTextColor="#123456"
          classNames={{ input: 'placeholder:text-rose-500' }}
        />
        <SearchBar testID="harmony-custom-height-search" styles={{ container: { height: 40 } }} />
      </>,
    )

    for (const testID of [
      'harmony-input',
      'harmony-multiline',
      'harmony-search',
      'harmony-custom-height-search',
    ]) {
      expect(screen.getByTestId(testID).props.nativeID).toBeUndefined()
    }
    expect(screen.getByTestId('harmony-input').props.className).toContain('text-tsuki-foreground')
    expect(screen.getByTestId('harmony-search').props.className).toContain('text-tsuki-foreground')
    for (const testID of ['harmony-input', 'harmony-search']) {
      const field = screen.getByTestId(testID)
      expect(field.props.placeholderTextColor).toBe('#4E5969')
      expect(field.props.className).not.toContain('placeholder:text-tsuki-muted')
    }
    for (const testID of ['harmony-custom-input', 'harmony-custom-search']) {
      const field = screen.getByTestId(testID)
      expect(field.props.placeholderTextColor).toBe('#123456')
      expect(field.props.className).toContain('placeholder:text-rose-500')
      expect(field.props.className).not.toContain('placeholder:text-tsuki-muted')
    }

    const inputStyle = StyleSheet.flatten(screen.getByTestId('harmony-input').props.style)
    expect(inputStyle).toMatchObject({
      height: 44,
      lineHeight: 20,
      paddingTop: 12,
      paddingBottom: 12,
    })
    const search = screen.getByTestId('harmony-search')
    expect(search.props.textAlign).toBe('center')
    expect(search.props.textAlignVertical).toBeUndefined()
    expect(search.props.includeFontPadding).toBeUndefined()
    expect(StyleSheet.flatten(search.props.style)).toMatchObject({
      height: 36,
      lineHeight: 20,
      paddingTop: 8,
      paddingBottom: 8,
    })
    expect(
      StyleSheet.flatten(screen.getByTestId('harmony-custom-height-search').props.style),
    ).toMatchObject({
      height: 40,
      lineHeight: 20,
      paddingTop: 10,
      paddingBottom: 10,
    })

    const inlineStyle = StyleSheet.flatten(screen.getByTestId('harmony-inline-input').props.style)
    expect(inlineStyle).toMatchObject({
      minHeight: 24,
      lineHeight: 20,
      paddingTop: 2,
      paddingBottom: 2,
    })
    expect(inlineStyle.height).toBeUndefined()
    expect(screen.getByTestId('harmony-multiline').props.textAlignVertical).toBeUndefined()
    expect(StyleSheet.flatten(screen.getByTestId('harmony-multiline').props.style).lineHeight).toBe(
      undefined,
    )
  })

  it('uses an injected native single-line adapter without RN font compensation', async () => {
    await render(
      <TsukiProvider
        theme={{ singleLineTextInput: { Component: TextInput, mode: 'native-single-line' } }}
      >
        <Input
          testID="native-input"
          styles={{ input: { fontFamily: 'Native Sans', lineHeight: 24, paddingTop: 10 } }}
        />
        <SearchBar
          testID="native-search"
          styles={{ input: { fontFamily: 'Native Sans', lineHeight: 24, paddingBottom: 10 } }}
        />
      </TsukiProvider>,
    )
    for (const field of [screen.getByTestId('native-input'), screen.getByTestId('native-search')]) {
      const style = StyleSheet.flatten(field.props.style)
      expect(style).toMatchObject({
        flex: 1,
        minWidth: 0,
        height: '100%',
        color: expect.any(String),
        fontSize: 16,
        fontFamily: 'Native Sans',
        paddingTop: 0,
        paddingBottom: 0,
      })
      expect(style.lineHeight).toBeUndefined()
      expect(field.props.className).toBeUndefined()
    }
  })

  it('keeps Android RN TextInput alignment props with the native adapter configured', async () => {
    setPlatform('android')
    await render(
      <TsukiProvider
        theme={{ singleLineTextInput: { Component: TextInput, mode: 'native-single-line' } }}
      >
        <Input
          testID="android-native-input"
          cursorColor="#123456"
          textAlignVertical="bottom"
          {...({ includeFontPadding: true } as object)}
        />
        <SearchBar
          testID="android-native-search"
          cursorColor="#234567"
          textAlignVertical="top"
          {...({ includeFontPadding: true } as object)}
        />
      </TsukiProvider>,
    )
    for (const field of [
      screen.getByTestId('android-native-input'),
      screen.getByTestId('android-native-search'),
    ]) {
      const style = StyleSheet.flatten(field.props.style)
      expect(field.props.cursorColor).toMatch(/^#/)
      expect(field.props.textAlignVertical).toMatch(/^(top|bottom)$/)
      expect(field.props.includeFontPadding).toBe(true)
      expect(style).toMatchObject({ flex: 1, minWidth: 0, height: '100%' })
      expect(style.lineHeight).toBeUndefined()
      expect(style.paddingTop).toBe(0)
      expect(field.props.className).toContain('flex-1')
    }
  })

  it('keeps Android RN TextInput alignment props and normalization by default', async () => {
    setPlatform('android')
    await render(
      <>
        <Input testID="android-input" />
        <SearchBar testID="android-search" />
        <Input
          testID="android-custom-input"
          placeholderTextColor="#123456"
          classNames={{ input: 'placeholder:text-rose-500' }}
        />
        <SearchBar
          testID="android-custom-search"
          placeholderTextColor="#123456"
          classNames={{ input: 'placeholder:text-rose-500' }}
        />
      </>,
    )
    for (const testID of ['android-input', 'android-search']) {
      const field = screen.getByTestId(testID)
      const style = StyleSheet.flatten(field.props.style)
      expect(field.props.textAlignVertical).toBe('center')
      expect(field.props.includeFontPadding).toBe(false)
      expect(style.lineHeight).toBeUndefined()
      expect(style.paddingTop).toBe(0)
      expect(style.paddingBottom).toBe(0)
      expect(style.paddingLeft).toBe(0)
      expect(style.paddingRight).toBe(0)
    }
    for (const testID of ['android-input', 'android-search']) {
      const field = screen.getByTestId(testID)
      expect(field.props.placeholderTextColor).toBe('#4E5969')
      expect(field.props.className).not.toContain('placeholder:text-tsuki-muted')
    }
    for (const testID of ['android-custom-input', 'android-custom-search']) {
      const field = screen.getByTestId(testID)
      expect(field.props.placeholderTextColor).toBe('#123456')
      expect(field.props.className).toContain('placeholder:text-rose-500')
      expect(field.props.className).not.toContain('placeholder:text-tsuki-muted')
    }
  })

  it('allows explicit Android horizontal padding to override zero defaults', async () => {
    setPlatform('android')
    await render(<Input testID="android-explicit-padding" styles={{ input: { paddingLeft: 8 } }} />)
    const style = StyleSheet.flatten(screen.getByTestId('android-explicit-padding').props.style)
    expect(style.paddingLeft).toBe(8)
    expect(style.paddingRight).toBe(0)
  })

  it('preserves lineHeight on web for Input and SearchBar', async () => {
    setPlatform('web')
    await render(
      <>
        <Input
          testID="web-input"
          styles={{ input: { fontSize: 16, lineHeight: 24 } }}
          classNames={{ input: 'placeholder:text-rose-500' }}
        />
        <SearchBar
          testID="web-search"
          styles={{ input: { fontSize: 16, lineHeight: 24 } }}
          placeholderTextColor="#123456"
          classNames={{ input: 'placeholder:text-rose-500' }}
        />
      </>,
    )

    expect(StyleSheet.flatten(screen.getByTestId('web-input').props.style)).toMatchObject({
      fontSize: 16,
      lineHeight: 24,
    })
    expect(StyleSheet.flatten(screen.getByTestId('web-search').props.style)).toMatchObject({
      fontSize: 16,
      lineHeight: 24,
    })
    expect(screen.getByTestId('web-input').props.includeFontPadding).toBeUndefined()
    expect(screen.getByTestId('web-search').props.includeFontPadding).toBeUndefined()
    expect(screen.getByTestId('web-input').props.placeholderTextColor).toBe('#4E5969')
    expect(screen.getByTestId('web-search').props.placeholderTextColor).toBe('#123456')
    for (const testID of ['web-input', 'web-search']) {
      const className = screen.getByTestId(testID).props.className
      expect(className).toContain('placeholder:text-rose-500')
      expect(className).not.toContain('placeholder:text-tsuki-muted')
    }
  })

  it('respects explicit vertical alignment and centers only single-line showCount rows', async () => {
    setPlatform('android')
    await render(
      <>
        <Input testID="bottom-input" textAlignVertical="bottom" />
        <SearchBar testID="top-search" textAlignVertical="top" />
        <Input testID="count-input" showCount />
        <Input testID="count-multiline" multiline showCount />
      </>,
    )

    expect(screen.getByTestId('bottom-input').props.textAlignVertical).toBe('bottom')
    expect(screen.getByTestId('top-search').props.textAlignVertical).toBe('top')
    expect(screen.getByTestId('count-input').parent?.props.className).toContain('items-center')
    expect(screen.getByTestId('count-multiline').parent?.props.className).toContain('items-start')
  })
})
