import { render, screen } from '@testing-library/react-native'
import { View } from 'react-native'
import { renderTextContent } from '../text/render-text'

it('wraps nested text primitives including zero and bigint in Text nodes', async () => {
  await render(<View>{renderTextContent(['Pressed ', [0, ' times and '], 2n])}</View>)

  expect(screen.getByText('Pressed 0 times and 2')).toBeOnTheScreen()
})
