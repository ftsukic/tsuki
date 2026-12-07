import { render, screen } from '@testing-library/react-native'
import { Button, TsukiProvider } from '..'

it('renders the secondary fill variant with foreground content and loading colors', async () => {
  const view = await render(
    <TsukiProvider scheme="dark">
      <>
        <Button variant="secondary">Secondary</Button>
        <Button variant="secondary" loading>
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
  const indicator = view.root?.queryAll(
    (instance) => instance.props.accessible === false && instance.props.size === 'small',
  )[0]
  expect(indicator?.props.color).toBe('#F2F3F5')
  expect(loading.props.accessibilityState).toMatchObject({ busy: true, disabled: true })

  const disabled = screen.getByRole('button', { name: 'Unavailable secondary', disabled: true })
  expect(disabled.props.className).toContain('opacity-tsuki-button-disabled-opacity')
})
