import { render, screen } from '@testing-library/react-native'
import { ConfigProvider, Input, SearchBar, TsukiProvider } from '..'

describe('Input and SearchBar cursor colors', () => {
  it('defaults both colors to the active TsukiProvider primary color', async () => {
    await render(
      <TsukiProvider scheme="dark">
        <Input testID="input" />
        <SearchBar testID="search" />
      </TsukiProvider>,
    )

    for (const testID of ['input', 'search']) {
      expect(screen.getByTestId(testID).props).toMatchObject({
        cursorColor: '#3C7EFF',
        selectionColor: '#3C7EFF',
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
        selectionColor: '#A12345',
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
        selectionColor: '#B23456',
      })
    }
  })

  it('preserves explicit cursor and selection colors', async () => {
    await render(
      <TsukiProvider scheme="light" theme={{ semantic: { colorPrimary: '#A12345' } }}>
        <Input testID="input" cursorColor="#112233" selectionColor="#223344" />
        <SearchBar testID="search" cursorColor="#334455" selectionColor="#445566" />
      </TsukiProvider>,
    )

    expect(screen.getByTestId('input').props).toMatchObject({
      cursorColor: '#112233',
      selectionColor: '#223344',
    })
    expect(screen.getByTestId('search').props).toMatchObject({
      cursorColor: '#334455',
      selectionColor: '#445566',
    })
  })
})
