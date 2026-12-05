import { FixtureOverview } from '../../__fixtures__/fixture-overview'
import Basic from './examples/basic'
import ButtonVariant from './examples/button-variant'
import Disabled from './examples/disabled'
import Group from './examples/group'
import Options from './examples/options'
import Shapes from './examples/shapes'
import Theme from './examples/theme'

export default function RadioOverview() {
  return (
    <FixtureOverview
      items={[
        {
          id: 'basic',
          title: 'Basic',
          description: 'Use a radio control in a Cell settings row.',
          render: () => <Basic />,
        },
        {
          id: 'shapes',
          title: 'Shapes',
          description: 'Compare dot, round, and square indicators.',
          render: () => <Shapes />,
        },
        {
          id: 'group',
          title: 'Radio group',
          description: 'Select one value from controlled radio children.',
          render: () => <Group />,
        },
        {
          id: 'options',
          title: 'Options',
          description: 'Render choices from an options array.',
          render: () => <Options />,
        },
        {
          id: 'button-variant',
          title: 'Button variant',
          description: 'Use equal width button style choices.',
          render: () => <ButtonVariant />,
        },
        {
          id: 'disabled',
          title: 'Disabled states',
          description: 'Disable an item or the complete group.',
          render: () => <Disabled />,
        },
        {
          id: 'theme',
          title: 'Theme tokens',
          description: 'Override radio size, spacing, and animation tokens.',
          render: () => <Theme />,
        },
      ]}
    />
  )
}
