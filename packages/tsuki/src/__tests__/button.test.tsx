import { render, screen } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { Button, TsukiProvider } from '..'

function findProgressBars(view: Awaited<ReturnType<typeof render>>) {
  return view.root?.queryAll((instance) => instance.props.accessibilityRole === 'progressbar') ?? []
}

function spinnerSize(progressBar: ReturnType<typeof findProgressBars>[number]) {
  const spinner = progressBar.queryAll((instance) => {
    const style = StyleSheet.flatten(instance.props.style)
    return typeof style?.width === 'number' && style.width === style.height
  })[0]
  return StyleSheet.flatten(spinner?.props.style)?.width
}

function spinnerColors(progressBar: ReturnType<typeof findProgressBars>[number]) {
  return progressBar
    .queryAll((instance) => StyleSheet.flatten(instance.props.style)?.backgroundColor != null)
    .map((instance) => StyleSheet.flatten(instance.props.style)?.backgroundColor)
    .filter((color) => color !== 'transparent')
}

it('renders the secondary fill variant with foreground content and loading colors', async () => {
  const view = await render(
    <TsukiProvider scheme="dark">
      <>
        <Button variant="secondary">Secondary</Button>
        <Button variant="secondary" loading loadingType="spinner">
          Loading secondary
        </Button>
        <Button variant="secondary" disabled>
          Unavailable secondary
        </Button>
      </>
    </TsukiProvider>,
  )

  const secondary = screen.getByRole('button', { name: 'Secondary' })
  const secondaryClasses = String(secondary.props.className).split(/\s+/)
  expect(secondaryClasses).toContain('bg-tsuki-fill')
  expect(secondaryClasses).not.toContain('border')
  expect(String(screen.getByText('Secondary').props.className)).toContain('text-tsuki-foreground')

  const loading = screen.getByRole('button', { name: 'Loading secondary', disabled: true })
  const progressBars = findProgressBars(view)
  expect(progressBars).toHaveLength(1)
  expect(progressBars[0].props).toMatchObject({
    accessible: false,
    accessibilityRole: 'progressbar',
  })
  expect(spinnerSize(progressBars[0])).toBe(16)
  expect(new Set(spinnerColors(progressBars[0]))).toEqual(new Set(['#F2F3F5']))
  expect(loading.props.accessibilityState).toMatchObject({ busy: true, disabled: true })

  const disabled = screen.getByRole('button', { name: 'Unavailable secondary', disabled: true })
  expect(disabled.props.className).toContain('opacity-tsuki-button-disabled-opacity')
})

it('uses a circular loading indicator by default', async () => {
  const view = await render(
    <Button loading testID="default-loading">
      Loading
    </Button>,
  )

  expect(spinnerColors(findProgressBars(view)[0])).toHaveLength(0)
})

it('uses the Button theme loading type unless a prop overrides it', async () => {
  const view = await render(
    <TsukiProvider theme={{ components: { Button: { loadingType: 'spinner' } } }}>
      <>
        <Button loading testID="theme-loading">
          Theme loading
        </Button>
        <Button loading loadingType="circular" testID="explicit-loading">
          Explicit loading
        </Button>
      </>
    </TsukiProvider>,
  )

  const progressBars = findProgressBars(view)
  expect(progressBars).toHaveLength(2)
  expect(spinnerColors(progressBars[0])).not.toHaveLength(0)
  expect(spinnerColors(progressBars[1])).toHaveLength(0)
})

it('sizes Button loading spinners for each button size and uses the matching content color', async () => {
  await render(
    <>
      <Button loading loadingType="spinner" size="small" variant="secondary" testID="small-loading">
        Small
      </Button>
      <Button loading loadingType="spinner" size="medium" variant="solid" testID="medium-loading">
        Medium
      </Button>
      <Button loading loadingType="spinner" size="large" variant="link" testID="large-loading">
        Large
      </Button>
    </>,
  )

  const progressBars = ['small-loading', 'medium-loading', 'large-loading'].map(
    (testID) =>
      screen
        .getByTestId(testID)
        .queryAll((instance) => instance.props.accessibilityRole === 'progressbar')[0],
  )
  expect(progressBars.map(spinnerSize)).toEqual([14, 16, 18])
  expect(progressBars.map((progressBar) => new Set(spinnerColors(progressBar)))).toEqual([
    new Set(['#1D2129']),
    new Set(['#ffffff']),
    new Set(['#165DFF']),
  ])
})

it('resolves Button loadingSize from the prop, theme, and size defaults', async () => {
  const view = await render(
    <>
      <Button loading loadingType="spinner" size="small" testID="default-small-loading">
        Small
      </Button>
      <Button loading loadingType="spinner" size="medium" testID="default-medium-loading">
        Medium
      </Button>
      <Button loading loadingType="spinner" size="large" testID="default-large-loading">
        Large
      </Button>
      <TsukiProvider theme={{ components: { Button: { loadingSize: 22 } } }}>
        <Button loading loadingType="spinner" testID="theme-loading">
          Theme
        </Button>
        <Button loading loadingType="spinner" loadingSize={27} testID="prop-loading">
          Prop
        </Button>
      </TsukiProvider>
    </>,
  )

  const testIDs = [
    'default-small-loading',
    'default-medium-loading',
    'default-large-loading',
    'theme-loading',
    'prop-loading',
  ]
  const progressBars = testIDs.map(
    (testID) =>
      screen
        .getByTestId(testID)
        .queryAll((instance) => instance.props.accessibilityRole === 'progressbar')[0],
  )
  expect(progressBars.map(spinnerSize)).toEqual([14, 16, 18, 22, 27])
  expect(view.root).toBeTruthy()
})
