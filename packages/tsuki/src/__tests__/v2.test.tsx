import { fireEvent, render, screen } from '@testing-library/react-native'
import {
  Button,
  cn,
  ConfigProvider,
  Input,
  Portal,
  serializeTheme,
  Text as TsukiText,
  TsukiProvider,
  useTsukiTheme,
} from '..'
import type { ResolvedTheme, ThemeScopeKind, ThemeScopeRenderer } from '..'
import { StyleSheet, Text, View, Platform } from 'react-native'
import { renderTextContent } from '../text/render-text'

function ThemeProbe({ testID }: { testID: string }) {
  const theme = useTsukiTheme()
  return (
    <Text testID={testID}>
      {theme.semantic.colorPrimary}:{theme.components.Button.height}
    </Text>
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

describe('Tsuki v2 theme scopes', () => {
  it('merges nested overrides and resets inheritance to scheme defaults', async () => {
    await render(
      <TsukiProvider
        scheme="dark"
        theme={{ semantic: { colorPrimary: '#123456' }, components: { Button: { height: 52 } } }}
      >
        <ThemeProbe testID="root-theme" />
        <ConfigProvider
          theme={{ semantic: { colorPrimary: '#654321' }, components: { Button: { height: 60 } } }}
        >
          <ThemeProbe testID="nested-theme" />
        </ConfigProvider>
        <ConfigProvider theme={{ inherit: false, semantic: { colorPrimary: '#abcdef' } }}>
          <ThemeProbe testID="reset-theme" />
        </ConfigProvider>
      </TsukiProvider>,
    )

    expect(screen.getByTestId('root-theme').props.children).toEqual(['#123456', ':', 52])
    expect(screen.getByTestId('nested-theme').props.children).toEqual(['#654321', ':', 60])
    expect(screen.getByTestId('reset-theme').props.children).toEqual(['#abcdef', ':', 44])
  })

  it('serializes semantic and component tokens to CSS variables', async () => {
    let theme: ResolvedTheme | undefined
    function CaptureTheme() {
      theme = useTsukiTheme()
      return null
    }

    await render(
      <TsukiProvider
        scheme="light"
        theme={{ components: { Button: { loadingType: 'spinner', pressFeedback: 'overlay' } } }}
      >
        <CaptureTheme />
      </TsukiProvider>,
    )

    const variables = serializeTheme(theme!)
    expect(theme?.components.Button.pressFeedback).toBe('overlay')
    expect(theme?.components.Button.loadingType).toBe('spinner')
    expect(variables).toMatchObject({
      '--tsuki-color-primary': '#165DFF',
      '--tsuki-color-fill': '#F2F3F5',
      '--tsuki-color-fill-strong': '#E5E6EB',
      '--tsuki-button-border-radius': '8px',
      '--tsuki-input-height': '44px',
      '--tsuki-switch-animation-duration': '180ms',
      '--tsuki-checkbox-disabled-opacity': '0.4',
      '--tsuki-avatar-font-scale': '1',
      '--tsuki-button-content-font-size': '14px',
      '--tsuki-radio-dot-size': '10px',
    })
    expect(variables).not.toHaveProperty('--tsuki-button-press-feedback')
    expect(variables).not.toHaveProperty('--tsuki-button-loading-type')
  })

  it('keeps component font token defaults on their original baseline', async () => {
    let resolved: ResolvedTheme | undefined
    function CaptureDefaults() {
      resolved = useTsukiTheme()
      return null
    }

    await render(
      <TsukiProvider scheme="light">
        <CaptureDefaults />
      </TsukiProvider>,
    )

    expect(resolved?.components.Text).toMatchObject({
      bodyFontSize: 16,
      bodySmFontSize: 14,
      labelFontSize: 14,
      captionFontSize: 12,
      titleFontSize: 20,
      headingFontSize: 24,
    })
    expect(resolved?.components.Button).toMatchObject({
      contentFontSizeSmall: 14,
      contentFontSize: 14,
      contentFontSizeLarge: 14,
    })
    expect(resolved?.components.ActionSheet).toMatchObject({
      titleFontSize: 16,
      descriptionFontSize: 14,
      actionFontSize: 16,
      contentFontSize: 16,
    })
    expect(resolved?.components.SearchBar).toMatchObject({ fontSize: 16, cancelFontSize: 14 })
    expect(resolved?.components.Segmented).toMatchObject({
      smallFontSize: 12,
      fontSize: 14,
      largeFontSize: 14,
    })
    expect(resolved?.components.Picker).toMatchObject({ itemFontSize: 14, toolbarFontSize: 14 })
    expect(resolved?.components.Tag).toMatchObject({
      fontSizeSmall: 11,
      fontSize: 12,
      fontSizeLarge: 14,
    })
    expect(resolved?.components.Tabs).toMatchObject({ fontSize: 14, badgeFontSize: 10 })
    expect(resolved?.components.Tooltip.fontSize).toBe(12)
  })

  it('resolves typography scale, preserves explicit component font overrides, and inherits platform font family', async () => {
    let resolved: ResolvedTheme | undefined
    function CaptureTypography() {
      resolved = useTsukiTheme()
      return null
    }
    await render(
      <TsukiProvider
        theme={{
          typography: { fontScale: { default: 2 }, fontFamily: { default: 'Example Sans' } },
          components: { Button: { contentFontSize: 30 }, Avatar: { fontScale: 3 } },
        }}
      >
        <ConfigProvider theme={{ typography: { fontScale: 1.5 } }}>
          <CaptureTypography />
        </ConfigProvider>
      </TsukiProvider>,
    )
    expect(resolved?.typography).toEqual({ fontScale: 1.5, fontFamily: 'Example Sans' })
    expect(resolved?.components.Button.contentFontSize).toBe(30)
    expect(resolved?.components.Button.contentFontSizeSmall).toBe(21)
    expect(resolved?.components.Cell.lineHeight).toBe(33)
    expect(resolved?.components.Avatar.fontScale).toBe(3)
  })

  it('scales nested typography directly from the unscaled baseline', async () => {
    let resolved: ResolvedTheme | undefined
    function CaptureTypography() {
      resolved = useTsukiTheme()
      return null
    }

    await render(
      <TsukiProvider theme={{ typography: { fontScale: 1.125 } }}>
        <ConfigProvider theme={{ typography: { fontScale: 1.25 } }}>
          <CaptureTypography />
        </ConfigProvider>
      </TsukiProvider>,
    )

    expect(resolved?.typography.fontScale).toBe(1.25)
    expect(resolved?.components.Button.contentFontSizeSmall).toBe(17.5)
    expect(resolved?.components.Cell.lineHeight).toBe(27.5)
    expect(resolved?.components.Text.headingFontSize).toBe(30)
  })

  it('keeps framework chrome typography and dimensions stable under internal scaling', async () => {
    let resolved: ResolvedTheme | undefined
    function CaptureTypography() {
      resolved = useTsukiTheme()
      return null
    }

    await render(
      <TsukiProvider theme={{ typography: { fontScale: 2 } }}>
        <CaptureTypography />
      </TsukiProvider>,
    )

    expect(resolved?.components.Text.bodyFontSize).toBe(32)
    expect(resolved?.components.Avatar).toMatchObject({ sizeMedium: 36, fontScale: 1 })
    expect(resolved?.components.Badge.fontSize).toBe(10)
    expect(resolved?.components.Navbar).toMatchObject({
      height: 44,
      titleFontSize: 16,
      iconSize: 16,
    })
    expect(resolved?.components.BottomBar).toMatchObject({
      height: 56,
      labelFontSize: 11,
      labelLineHeight: 14,
      iconSize: 22,
    })
  })

  it('inherits and overrides allowFontScaling across theme scopes', async () => {
    const resolved: (boolean | undefined)[] = []
    function CaptureTypography() {
      resolved.push(useTsukiTheme().typography.allowFontScaling)
      return null
    }

    await render(
      <TsukiProvider theme={{ typography: { allowFontScaling: false } }}>
        <CaptureTypography />
        <ConfigProvider theme={{ typography: { fontScale: 1.25 } }}>
          <CaptureTypography />
        </ConfigProvider>
        <ConfigProvider theme={{ typography: { allowFontScaling: true } }}>
          <CaptureTypography />
        </ConfigProvider>
        <ConfigProvider theme={{ inherit: false }}>
          <CaptureTypography />
        </ConfigProvider>
      </TsukiProvider>,
    )

    expect(resolved).toEqual([false, false, true, undefined])
  })

  it('falls back to the inherited typography scale for invalid fontScale values', async () => {
    const resolved: ResolvedTheme[] = []
    function CaptureTypography() {
      resolved.push(useTsukiTheme())
      return null
    }

    await render(
      <TsukiProvider theme={{ typography: { fontScale: 1.5 } }}>
        <ConfigProvider theme={{ typography: { fontScale: Number.NaN } }}>
          <CaptureTypography />
        </ConfigProvider>
        <ConfigProvider theme={{ typography: { fontScale: 0 } }}>
          <CaptureTypography />
        </ConfigProvider>
      </TsukiProvider>,
    )

    expect(resolved.slice(-2).map((theme) => theme.typography.fontScale)).toEqual([1.5, 1.5])
    expect(resolved.slice(-2).map((theme) => theme.components.Button.contentFontSizeSmall)).toEqual(
      [21, 21],
    )
  })

  it('resolves platform typography values and applies font family to Text helpers with style precedence', async () => {
    const originalPlatform = Object.getOwnPropertyDescriptor(Platform, 'OS')
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      enumerable: originalPlatform?.enumerable ?? true,
      writable: true,
      value: 'android',
    })

    try {
      await render(
        <TsukiProvider
          theme={{
            typography: {
              fontScale: { ios: 2, android: 1.25, default: 1.5 },
              fontFamily: { ios: 'iOS Sans', android: 'Android Sans', default: 'Fallback Sans' },
            },
          }}
        >
          <TsukiText testID="theme-font">Theme font</TsukiText>
          <TsukiText testID="explicit-font" style={{ fontFamily: 'Explicit Sans' }}>
            Explicit font
          </TsukiText>
          {renderTextContent('Helper text', { testID: 'helper-font' })}
        </TsukiProvider>,
      )

      expect(StyleSheet.flatten(screen.getByTestId('theme-font').props.style).fontFamily).toBe(
        'Android Sans',
      )
      expect(StyleSheet.flatten(screen.getByTestId('explicit-font').props.style).fontFamily).toBe(
        'Explicit Sans',
      )
      expect(StyleSheet.flatten(screen.getByTestId('helper-font').props.style).fontFamily).toBe(
        'Android Sans',
      )
    } finally {
      if (originalPlatform) Object.defineProperty(Platform, 'OS', originalPlatform)
    }
  })

  it('updates the resolved theme when the scheme and override change', async () => {
    const view = await render(
      <TsukiProvider scheme="light">
        <ThemeProbe testID="dynamic-theme" />
      </TsukiProvider>,
    )

    expect(screen.getByTestId('dynamic-theme').props.children).toEqual(['#165DFF', ':', 44])

    await view.rerender(
      <TsukiProvider
        scheme="dark"
        theme={{ semantic: { colorPrimary: '#123456' }, components: { Button: { height: 56 } } }}
      >
        <ThemeProbe testID="dynamic-theme" />
      </TsukiProvider>,
    )

    expect(screen.getByTestId('dynamic-theme').props.children).toEqual(['#123456', ':', 56])
  })

  it('bridges serialized CSS variables through renderThemeScope for root, ConfigProvider, and overlays', async () => {
    const scopes: Array<{ kind: ThemeScopeKind; primary: string }> = []
    const renderThemeScope: ThemeScopeRenderer = ({ kind, variables, children }) => {
      scopes.push({ kind, primary: variables['--tsuki-color-primary'] })
      return <View testID={`theme-scope-${kind}`}>{children}</View>
    }

    await render(
      <TsukiProvider renderThemeScope={renderThemeScope} scheme="dark">
        <ConfigProvider theme={{ semantic: { colorPrimary: '#7c3aed' } }}>
          <Portal>
            <Text>Portaled content</Text>
          </Portal>
        </ConfigProvider>
      </TsukiProvider>,
    )

    expect(screen.getByText('Portaled content')).toBeTruthy()
    expect(scopes).toEqual(
      expect.arrayContaining([
        { kind: 'root', primary: '#3C7EFF' },
        { kind: 'scope', primary: '#7c3aed' },
        { kind: 'overlay', primary: '#7c3aed' },
      ]),
    )
  })
})

describe('Tsuki v2 class merging', () => {
  it.each([
    ['h-tsuki-button h-12', 'h-12'],
    ['h-12 h-tsuki-button', 'h-tsuki-button'],
    ['rounded-tsuki-button rounded-xl', 'rounded-xl'],
    ['rounded-xl rounded-tsuki-button', 'rounded-tsuki-button'],
    ['rounded-tsuki-dialog rounded-2xl', 'rounded-2xl'],
    ['rounded-tsuki-popup rounded-none', 'rounded-none'],
    ['w-tsuki-dialog w-80', 'w-80'],
    ['bg-tsuki-primary bg-red-500', 'bg-red-500'],
    ['bg-tsuki-surface-elevated bg-blue-500', 'bg-blue-500'],
    ['text-tsuki-dialog-title text-red-500', 'text-tsuki-dialog-title text-red-500'],
    ['text-tsuki-dialog-title text-lg', 'text-lg'],
    ['text-tsuki-cell-font-size text-red-500', 'text-tsuki-cell-font-size text-red-500'],
    ['opacity-tsuki-button-disabled-opacity opacity-50', 'opacity-50'],
    ['duration-tsuki-popup duration-300', 'duration-300'],
  ])('merges %s to %s', (input, expected) => {
    expect(cn(input)).toBe(expected)
  })
})

describe('Tsuki v2 foundation components', () => {
  it('applies CVA variants and size classes', async () => {
    await render(
      <Button variant="outlined" size="large">
        Continue
      </Button>,
    )

    const className = screen.getByRole('button').props.className as string
    expect(className).toContain('bg-tsuki-surface')
    expect(className).toContain('h-12')
    expect(className).toContain('px-5')
    expect(className).not.toContain('bg-tsuki-primary')
  })

  it('wraps adjacent primitive label segments in one styled Text node', async () => {
    const view = await render(
      <Button styles={{ content: { letterSpacing: 1 } }}>Open {'bottom'}</Button>,
    )
    const labels = screen.getAllByText('Open bottom')

    expect(labels).toHaveLength(1)
    expect(StyleSheet.flatten(labels[0].props.style)).toMatchObject({ letterSpacing: 1 })
    expect(countBareTextChildren(view.toJSON())).toBe(0)
  })

  it('flattens Fragment label content into one Text node', async () => {
    const view = await render(
      <Button>
        <>Count: {3}</>
      </Button>,
    )

    expect(screen.getAllByText('Count: 3')).toHaveLength(1)
    expect(countBareTextChildren(view.toJSON())).toBe(0)
  })

  it('keeps custom Button elements untouched while wrapping mixed primitive content', async () => {
    const view = await render(
      <Button styles={{ content: { letterSpacing: 1 } }}>
        <Text testID="custom-child">Bold</Text> suffix
      </Button>,
    )
    const customChild = screen.getByTestId('custom-child')
    const suffix = screen.getByText('suffix')

    expect(StyleSheet.flatten(customChild.props.style)?.letterSpacing).toBeUndefined()
    expect(StyleSheet.flatten(suffix?.props.style)).toMatchObject({ letterSpacing: 1 })
    expect(countBareTextChildren(view.toJSON())).toBe(0)
  })

  it('detects renderable children through nested Fragments for icon spacing', async () => {
    const childCases = [
      { id: 'empty-string', children: '', hasRenderable: false },
      { id: 'null', children: null, hasRenderable: false },
      { id: 'undefined', children: undefined, hasRenderable: false },
      { id: 'false', children: false, hasRenderable: false },
      { id: 'true', children: true, hasRenderable: false },
      { id: 'empty-fragment', children: <></>, hasRenderable: false },
      {
        id: 'nested-empty-fragment',
        children: (
          <>
            <>{''}</>
            {null}
          </>
        ),
        hasRenderable: false,
      },
      {
        id: 'array-empty-content',
        children: [
          '',
          null,
          undefined,
          false,
          true,
          <>
            <>{''}</>
            {null}
          </>,
        ],
        hasRenderable: false,
      },
      {
        id: 'nested-fragment-text',
        children: (
          <>
            <>{'Label'}</>
          </>
        ),
        hasRenderable: true,
      },
      {
        id: 'nested-fragment-number',
        children: (
          <>
            <>{0}</>
          </>
        ),
        hasRenderable: true,
      },
      {
        id: 'array-nested-fragment-content',
        children: [
          'Open ',
          <>
            <>{'bottom'}</>
          </>,
        ],
        hasRenderable: true,
      },
    ]

    await render(
      <>
        {childCases.map(({ id, children }) => (
          <Button key={id} icon={<Text testID={`${id}-icon`}>+</Text>}>
            {children}
          </Button>
        ))}
      </>,
    )

    for (const { id, hasRenderable } of childCases) {
      const className = String(screen.getByTestId(`${id}-icon`).parent?.props.className ?? '')

      expect(className.includes('mr-2')).toBe(hasRenderable)
    }
  })

  it('supports round and circular icon button shapes without trailing icon margin', async () => {
    await render(
      <>
        <Button shape="round">Pill</Button>
        <Button
          shape="circle"
          size="small"
          accessibilityLabel="Small icon action"
          icon={<Text>+</Text>}
        />
        <Button
          shape="circle"
          size="medium"
          accessibilityLabel="Medium icon action"
          icon={<Text>✓</Text>}
        />
        <Button
          shape="circle"
          size="large"
          accessibilityLabel="Large icon action"
          icon={<Text>!</Text>}
        />
        <Button shape="circle" loading accessibilityLabel="Loading icon action" />
      </>,
    )

    const pillClasses = String(screen.getByRole('button', { name: 'Pill' }).props.className).split(
      /\s+/,
    )
    expect(pillClasses).toContain('rounded-full')
    expect(pillClasses).not.toContain('rounded-tsuki-button')
    expect(pillClasses).toContain('px-4')

    const smallCircleClasses = String(
      screen.getByRole('button', { name: 'Small icon action' }).props.className,
    ).split(/\s+/)
    expect(smallCircleClasses).toEqual(
      expect.arrayContaining(['rounded-full', 'h-9', 'w-9', 'px-0']),
    )
    expect(smallCircleClasses).not.toContain('px-3')
    expect(screen.getByText('+').parent?.props.className).toBe('')

    const mediumCircleClasses = String(
      screen.getByRole('button', { name: 'Medium icon action' }).props.className,
    ).split(/\s+/)
    expect(mediumCircleClasses).toEqual(
      expect.arrayContaining(['rounded-full', 'h-tsuki-button', 'w-tsuki-button', 'px-0']),
    )
    expect(mediumCircleClasses).not.toContain('px-4')
    expect(screen.getByText('✓').parent?.props.className).toBe('')

    const largeCircleClasses = String(
      screen.getByRole('button', { name: 'Large icon action' }).props.className,
    ).split(/\s+/)
    expect(largeCircleClasses).toEqual(
      expect.arrayContaining(['rounded-full', 'h-12', 'w-12', 'px-0']),
    )
    expect(largeCircleClasses).not.toContain('px-5')

    const loadingCircle = screen.getByRole('button', { name: 'Loading icon action' })
    expect(loadingCircle.props.accessibilityState).toMatchObject({ busy: true, disabled: true })
  })

  it('renders link buttons with compact sizing, primary text, and default hitSlop', async () => {
    await render(
      <>
        <Button variant="link">Forgot password</Button>
        <Button variant="link" hitSlop={16}>
          Custom hitSlop
        </Button>
      </>,
    )

    const linkButton = screen.getByRole('button', { name: 'Forgot password' })
    const linkClasses = String(linkButton.props.className).split(/\s+/)
    expect(linkClasses).toEqual(expect.arrayContaining(['bg-transparent', 'h-auto', 'px-0']))
    expect(linkClasses).not.toContain('h-tsuki-button')
    expect(linkClasses).not.toContain('px-4')
    expect(linkButton.props.hitSlop).toEqual({ top: 8, bottom: 8, left: 8, right: 8 })
    expect(String(screen.getByText('Forgot password').props.className)).toContain(
      'text-tsuki-primary',
    )

    const customHitSlopButton = screen.getByRole('button', { name: 'Custom hitSlop' })
    expect(customHitSlopButton.props.hitSlop).toBe(16)
  })

  it('exposes an accessible Button press action', async () => {
    const onPress = jest.fn()
    await render(<Button onPress={onPress}>Save</Button>)

    fireEvent.press(screen.getByRole('button', { name: 'Save' }))

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('keeps a loading Button busy and prevents presses', async () => {
    const onPress = jest.fn()
    await render(
      <Button loading onPress={onPress}>
        Save
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Save' })
    fireEvent.press(button)

    expect(onPress).not.toHaveBeenCalled()
    expect(button.props.accessibilityState).toMatchObject({ busy: true, disabled: true })
  })

  it('applies the icon slot class and lets style override the root style slot', async () => {
    await render(
      <Button
        icon={<Text>✓</Text>}
        classNames={{ icon: 'ml-4' }}
        style={{ minWidth: 120 }}
        styles={{ root: { minWidth: 80 } }}
      >
        Continue
      </Button>,
    )

    expect(screen.getByText('✓').parent?.props.className).toBe('mr-2 ml-4')
    expect(StyleSheet.flatten(screen.getByRole('button').props.style)).toMatchObject({
      minWidth: 120,
    })
  })

  it('lets primary className override classNames.root consistently with style > styles.root', async () => {
    await render(
      <>
        <Button className="bg-red-500" classNames={{ root: 'bg-blue-500 px-8' }}>
          Priority
        </Button>
        <Input
          accessibilityLabel="Priority input"
          className="border-red-500"
          classNames={{ root: 'border-blue-500 px-6' }}
        />
      </>,
    )

    const buttonClassName = screen.getByRole('button').props.className as string
    expect(buttonClassName).toContain('bg-red-500')
    expect(buttonClassName).toContain('px-8')
    expect(buttonClassName).not.toContain('bg-blue-500')

    const inputRootClassName = screen.getByLabelText('Priority input').parent?.props
      .className as string
    expect(inputRootClassName).toContain('border-red-500')
    expect(inputRootClassName).toContain('px-6')
    expect(inputRootClassName).not.toContain('border-blue-500')
  })

  it('forwards TextInput value and change behavior through Input', async () => {
    const onChangeText = jest.fn()
    const onFocus = jest.fn()
    const onBlur = jest.fn()
    await render(
      <Input
        accessibilityLabel="Email"
        value="a@example.com"
        onBlur={onBlur}
        onChangeText={onChangeText}
        onFocus={onFocus}
      />,
    )

    const input = screen.getByLabelText('Email')
    fireEvent.changeText(input, 'b@example.com')

    expect(onChangeText).toHaveBeenCalledWith('b@example.com')
    expect(input.props.onFocus).toBe(onFocus)
    expect(input.props.onBlur).toBe(onBlur)
    expect(input.props.value).toBe('a@example.com')
  })

  it('supports uncontrolled Input values and accessibility error hints', async () => {
    const onChangeText = jest.fn()
    await render(
      <Input
        accessibilityLabel="Amount"
        accessibilityHint="Enter a number"
        defaultValue="4"
        error="Amount is required"
        onChangeText={onChangeText}
        prefix={<Text>$</Text>}
        suffix={<Text>USD</Text>}
        classNames={{ prefix: 'mr-1', suffix: 'ml-1' }}
      />,
    )

    const input = screen.getByLabelText('Amount')
    fireEvent.changeText(input, '5')

    expect(onChangeText).toHaveBeenCalledWith('5')
    expect(input.props.accessibilityHint).toBe('Enter a number. Amount is required')
    expect(input.props.defaultValue).toBe('4')
    expect(input.parent?.props.className).toContain('border-tsuki-danger')
    for (const [text, spacing] of [
      ['$', 'mr-1'],
      ['USD', 'ml-1'],
    ] as const) {
      const className = String(screen.getByText(text).parent?.props.className ?? '')
      expect(className).toContain(spacing)
      for (const token of ['flex-row', 'items-center', 'justify-center', 'shrink-0']) {
        expect(className).toContain(token)
      }
    }
  })

  it('applies disabled opacity classes to Button and Input and adapts Input height for multiline', async () => {
    await render(
      <>
        <Button disabled>Disabled Button</Button>
        <Button loading>Loading Button</Button>
        <Input accessibilityLabel="Disabled Input" disabled />
        <Input accessibilityLabel="Notes" multiline />
      </>,
    )

    expect(screen.getByRole('button', { name: 'Disabled Button' }).props.className).toContain(
      'opacity-tsuki-button-disabled-opacity',
    )
    expect(screen.getByRole('button', { name: 'Loading Button' }).props.className).toContain(
      'opacity-tsuki-button-disabled-opacity',
    )

    const disabledInputRoot = screen.getByLabelText('Disabled Input').parent?.props
      .className as string
    expect(disabledInputRoot).toContain('opacity-tsuki-input-disabled-opacity')

    const notesInput = screen.getByLabelText('Notes')
    const notesRootClasses = String(notesInput.parent?.props.className ?? '').split(/\s+/)
    expect(notesInput.props.className).not.toContain('h-full')
    expect(notesRootClasses).toContain('min-h-tsuki-input')
    expect(notesRootClasses).not.toContain('h-tsuki-input')
  })

  it('gives disabled precedence over editable and reports the disabled state', async () => {
    await render(<Input accessibilityLabel="Locked" disabled editable />)

    const input = screen.getByLabelText('Locked')
    expect(input.props.editable).toBe(false)
    expect(input.props.accessibilityState).toMatchObject({ disabled: true })
  })
})
