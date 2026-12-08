import { render, screen } from '@testing-library/react-native'
import { StyleSheet, Platform } from 'react-native'
import { Input, SearchBar } from '..'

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

  it('centers Input and SearchBar text and applies native vertical defaults', async () => {
    await render(
      <>
        <Input testID="input" />
        <SearchBar testID="search" />
      </>,
    )

    for (const field of [screen.getByTestId('input'), screen.getByTestId('search')]) {
      expect(field.props.textAlignVertical).toBe('center')
      expect(field.props.includeFontPadding).toBe(false)
      expect(StyleSheet.flatten(field.props.style)).toMatchObject({
        paddingTop: 0,
        paddingBottom: 0,
      })
    }
  })

  it('removes native single-line lineHeight from styles without losing other styles', async () => {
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
        paddingTop: 0,
        paddingBottom: 0,
      })
      expect(style.lineHeight).toBeUndefined()
      expect(field.props.className).toContain('text-base')
      expect(field.props.className).toContain('leading-6')
    }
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
    expect(screen.getByTestId('inline-input').props.className).not.toContain('h-full')
    expect(screen.getByTestId('bordered-input').parent?.props.className).toContain(
      'border-tsuki-border',
    )
    expect(screen.getByTestId('bordered-input').props.className).toContain('h-full')
  })

  it('preserves multiline alignment and lineHeight', async () => {
    await render(
      <Input testID="multiline" multiline styles={{ input: { fontSize: 16, lineHeight: 24 } }} />,
    )

    const field = screen.getByTestId('multiline')
    expect(field.props.textAlignVertical).toBe('top')
    expect(field.props.includeFontPadding).toBeUndefined()
    expect(StyleSheet.flatten(field.props.style)).toMatchObject({ fontSize: 16, lineHeight: 24 })
  })

  it('preserves lineHeight on web for Input and SearchBar', async () => {
    setPlatform('web')
    await render(
      <>
        <Input testID="web-input" styles={{ input: { fontSize: 16, lineHeight: 24 } }} />
        <SearchBar testID="web-search" styles={{ input: { fontSize: 16, lineHeight: 24 } }} />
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
  })

  it('respects explicit vertical alignment and centers only single-line showCount rows', async () => {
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
