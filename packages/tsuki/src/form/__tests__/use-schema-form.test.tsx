/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import React from 'react'
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react-native'
import { useSchemaForm } from '../use-schema-form'
import { SchemaForm } from '../schema-form'
import { SchemaRender } from '../schema-render'
import { SchemaDialog } from '../schema-dialog'
import { FormProvider } from '../context'
import { createSchemaForm } from '../create-schema-form'
import { FormCancelError } from '../engine'
import { TsukiProvider } from '../../theme/tsuki-provider'
import { Cell } from '../../cell'
import { Input } from '../../input'
import type { SchemaFieldComponentProps } from '../schema-form'

jest.mock('../../overlay/transition', () => {
  const ReactModule = jest.requireActual('react')
  return {
    OverlayEntryTransition: ({
      entry,
    }: {
      entry: { content: React.ReactNode; mask?: React.ReactNode }
    }) => ReactModule.createElement(ReactModule.Fragment, null, entry.mask, entry.content),
  }
})

function SchemaDialogHarness({
  onConfirm,
  onVisibleChange,
}: {
  onConfirm: (values: Record<string, unknown>) => unknown
  onVisibleChange: (visible: boolean) => void
}) {
  const form = useSchemaForm(
    {
      name: {
        value: '',
        is: 'input',
        label: 'Name',
        placeholder: 'Name',
        rules: [{ required: true }],
      },
    },
    { errorDisplay: 'inline' },
  )
  return (
    <SchemaDialog
      form={form}
      defaultVisible
      title="Edit"
      onConfirm={onConfirm}
      onVisibleChange={onVisibleChange}
    />
  )
}

function CustomField({ value }: { value: string }) {
  return <>{value}</>
}
function CustomCellField({ name, required }: { name: string; required: boolean }) {
  return <Cell testID={`${name}-custom-cell`} title={name} required={required} />
}
function ControlledPasswordField({ value, onChange }: SchemaFieldComponentProps<string>) {
  return (
    <Cell
      title="Password"
      value={
        <Input
          testID="custom-password-input"
          onChangeText={onChange}
          textAlign="right"
          value={value ?? ''}
          visibilityToggle
        />
      }
    />
  )
}

describe('useSchemaForm', () => {
  it('keeps field subscriptions isolated and recomputes dynamic layout', async () => {
    const { result } = await renderHook(() =>
      useSchemaForm(() => ({
        a: { value: 1 },
        b: { value: 2 },
        dependent: { value: true, hidden: ({ values }) => values.a === 0 },
      })),
    )
    const form = result.current
    let aCalls = 0
    let bCalls = 0
    let layoutCalls = 0
    const unsubA = form.subscribeField('a', () => aCalls++)
    const unsubB = form.subscribeField('b', () => bCalls++)
    const unsubLayout = form.subscribeLayout(() => layoutCalls++)
    await act(async () => {
      form.setValue('a', 0)
    })
    expect(aCalls).toBe(1)
    expect(bCalls).toBe(0)
    expect(layoutCalls).toBe(1)
    expect(form.isHidden('dependent')).toBe(true)
    unsubA()
    unsubB()
    unsubLayout()
  })

  it('sets, assigns, resets, and handles submit locking and errors', async () => {
    const onError = jest.fn()
    const { result } = await renderHook(() =>
      useSchemaForm({ count: { value: 1 }, title: { value: 'initial' } }, { onError }),
    )
    const form = result.current
    await act(async () => {
      form.setField('count', { value: 3 })
      form.assign({ title: 'loaded' })
    })
    expect(form.getValues()).toEqual({ count: 3, title: 'loaded' })
    let release!: () => void
    const pending = form.handleSubmit(
      async () =>
        new Promise<void>((resolve) => {
          release = resolve
        }),
    )()
    expect(form.submitting).toBe(true)
    await expect(form.handleSubmit(async () => 'duplicate')()).resolves.toBeUndefined()
    await act(async () => {
      release()
      await pending
    })
    const failing = form.handleSubmit(async () => {
      throw new Error('save failed')
    })()
    await act(async () => {
      await failing
    })
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'save failed' }))
    const cancel = form.handleSubmit(async () => {
      throw new FormCancelError()
    })()
    await act(async () => {
      await cancel
    })
    expect(onError).toHaveBeenCalledTimes(1)
    await act(async () => {
      form.reset()
    })
    expect(form.getValues()).toEqual({ count: 1, title: 'initial' })
  })

  it('stores validation errors and clears them when a field changes', async () => {
    const { result } = await renderHook(() =>
      useSchemaForm(
        { email: { value: '', rules: [{ required: true }] } },
        { errorDisplay: 'inline' },
      ),
    )
    expect(() => result.current.validate()).toThrow()
    expect(result.current.errors.email).toBeTruthy()
    await act(async () => {
      result.current.setValue('email', 'ada@example.com')
    })
    await act(async () => {
      result.current.clearErrors('email')
    })
    expect(result.current.errors.email).toBeUndefined()
  })
})

describe('schema components', () => {
  it('updates controlled custom fields when their subscribed form value changes', async () => {
    const { result } = await renderHook(() =>
      useSchemaForm({
        password: { value: '', is: 'password', component: ControlledPasswordField },
      }),
    )
    await render(<SchemaForm form={result.current} />)

    await fireEvent.changeText(screen.getByTestId('custom-password-input'), 'A7!xxz')

    await waitFor(() =>
      expect(screen.getByTestId('custom-password-input').props.value).toBe('A7!xxz'),
    )
    expect(result.current.getValue('password')).toBe('A7!xxz')
  })

  it('renders input fields and schema render values', async () => {
    const { result } = await renderHook(() =>
      useSchemaForm({ name: { value: 'Ada', is: 'input', label: 'Name' } }),
    )
    await render(
      <FormProvider errorDisplay="inline">
        <SchemaForm form={result.current} />
      </FormProvider>,
    )
    expect(screen.getByText('Name')).toBeTruthy()
    await render(
      <FormProvider>
        <SchemaRender source={{ name: 'Ada' }} fields={[{ key: 'name', title: 'Name' }]} />
      </FormProvider>,
    )
    expect(screen.getByText('Ada')).toBeTruthy()
  })

  it('marks schema fields as group cells, including custom fields that render a Cell', async () => {
    const { result } = await renderHook(() =>
      useSchemaForm({
        first: { value: 'A', is: 'cell', label: 'First', cellProps: { testID: 'first-field' } },
        custom: { value: 'B', is: 'customCell', component: CustomCellField },
        last: { value: 'C', is: 'cell', label: 'Last', cellProps: { testID: 'last-field' } },
      }),
    )

    await render(<SchemaForm form={result.current} />)

    expect(screen.getByTestId('first-field-divider')).toBeTruthy()
    expect(screen.getByTestId('custom-custom-cell-divider')).toBeTruthy()
    expect(screen.queryByTestId('last-field-divider')).toBeNull()
  })

  it('defaults schema inputs to unbordered and keeps required validation separate from marks', async () => {
    const { result } = await renderHook(() =>
      useSchemaForm({
        inferred: {
          value: '',
          is: 'input',
          label: 'Inferred',
          rules: [{ required: true }],
          inputProps: { testID: 'inline-schema-input' },
        },
        explicit: {
          value: '',
          is: 'input',
          label: 'Explicit',
          required: true,
          rules: [{ required: true }],
        },
        optional: {
          value: '',
          is: 'input',
          label: 'Optional',
          required: false,
          rules: [{ required: true }],
        },
        custom: {
          value: '',
          is: 'customCell',
          component: CustomCellField,
          rules: [{ required: true }],
        },
      }),
    )

    await render(<SchemaForm form={result.current} showRequiredMark={false} />)

    expect(screen.getByTestId('inline-schema-input').parent?.props.className).toContain(
      'bg-transparent',
    )
    expect(screen.getByTestId('inline-schema-input').parent?.props.className).not.toContain(
      'border',
    )
    expect(screen.getAllByText('*')).toHaveLength(1)
    await act(async () => {
      expect(() => result.current.validate({ collectAll: true })).toThrow()
    })
    expect(result.current.errors).toMatchObject({
      inferred: '此项为必填项',
      explicit: '此项为必填项',
      optional: '此项为必填项',
      custom: '此项为必填项',
    })
  })

  it('renders SchemaRender groups as siblings and resolves array function fragments', async () => {
    await render(
      <FormProvider>
        <SchemaRender
          testID="render-root"
          source={{ name: 'Ada', role: 'Owner' }}
          fields={[
            (_source) => [
              { key: 'name', label: 'Name' },
              { key: 'role', label: 'Role' },
            ],
            {
              title: 'Details',
              groupProps: { testID: 'details-group', border: false },
              children: [
                {
                  key: 'role',
                  label: 'Role in group',
                  cellProps: { testID: 'group-field', divider: false },
                },
              ],
            },
          ]}
        />
      </FormProvider>,
    )
    const root = screen.getByTestId('render-root')
    const group = screen.getByTestId('details-group')
    expect(group.parent).toBe(root)
    expect(screen.getByText('Name')).toBeTruthy()
    expect(screen.getByTestId('group-field')).toBeTruthy()
  })

  it('passes SchemaForm cell, CellGroup, and input props through and splits group fields', async () => {
    const onContentSizeChange = jest.fn()
    const { result } = await renderHook(() =>
      useSchemaForm({
        applicant: { value: 'Ada', is: 'cell', label: 'Applicant' },
        details: {
          value: 'note',
          is: 'textarea',
          label: 'Details',
          maxLength: 40,
          inputProps: {
            testID: 'notes-input',
            textAlign: 'right',
            keyboardType: 'email-address',
            showCount: true,
            clearable: true,
            onContentSizeChange,
          },
        },
      }),
    )
    await render(
      <SchemaForm
        form={result.current}
        cellProps={{ divider: false, testID: 'form-cell' }}
        cellGroupProps={{ testID: 'form-group', style: { opacity: 0.5 } }}
      />,
    )
    expect(screen.getByText('Ada')).toBeTruthy()
    expect(screen.getAllByTestId('form-cell')).toHaveLength(2)
    expect(screen.getByTestId('form-group').props.style).toContainEqual({ opacity: 0.5 })
    const input = screen.getByDisplayValue('note')
    expect(input.props.maxLength).toBe(40)
    expect(input.props.textAlign).toBe('right')
    expect(input.props.keyboardType).toBe('email-address')
    expect(input.props.onContentSizeChange).toBe(onContentSizeChange)
    expect(screen.getByTestId('notes-input-clear')).toBeTruthy()

    const utils = await renderHook(() =>
      useSchemaForm({
        first: { value: 'A', is: 'cell', label: 'First' },
        groupOne: { value: undefined, is: 'group', label: 'Group one' },
        second: { value: 'B', is: 'cell', label: 'Second' },
        groupTwo: { value: undefined, is: 'group', label: 'Group two' },
        third: { value: 'C', is: 'cell', label: 'Third' },
      }),
    )
    await render(<SchemaForm form={utils.result.current} cellGroupProps={{ testID: 'section' }} />)
    const sections = screen.getAllByTestId('section')
    expect(sections).toHaveLength(3)
    expect(sections[0]?.parent).toBe(sections[1]?.parent)
    expect(sections[1]?.parent).toBe(sections[2]?.parent)
  })

  it('applies declared input props over inputProps and composes form and consumer handlers', async () => {
    const nestedChange = jest.fn()
    const declaredChange = jest.fn()
    const declaredFocus = jest.fn()
    const { result } = await renderHook(() =>
      useSchemaForm({
        secret: {
          value: '',
          is: 'input',
          label: 'Secret',
          placeholder: 'Declared placeholder',
          maxLength: 12,
          secureTextEntry: true,
          keyboardType: 'email-address',
          autoCapitalize: 'none',
          returnKeyType: 'next',
          clearable: true,
          onFocus: declaredFocus,
          onChangeText: declaredChange,
          inputProps: {
            testID: 'declared-input',
            placeholder: 'Nested placeholder',
            maxLength: 8,
            onChangeText: nestedChange,
          },
        },
      }),
    )
    await render(<SchemaForm form={result.current} />)
    const input = screen.getByTestId('declared-input')
    expect(input.props.placeholder).toBe('Declared placeholder')
    expect(input.props.maxLength).toBe(12)
    expect(input.props.secureTextEntry).toBe(true)
    expect(input.props.keyboardType).toBe('email-address')
    expect(input.props.autoCapitalize).toBe('none')
    await fireEvent.changeText(input, 'pass')
    await fireEvent(input, 'focus')
    expect(result.current.getValue('secret')).toBe('pass')
    expect(nestedChange).toHaveBeenCalledWith('pass')
    expect(declaredChange).toHaveBeenCalledWith('pass')
    expect(declaredFocus).toHaveBeenCalled()
    expect(screen.getByTestId('declared-input-clear')).toBeTruthy()
  })

  it('registers focus refs, advances to the next field, and can focus the first validation error', async () => {
    const firstFocus = jest.fn()
    const secondFocus = jest.fn()
    const { result } = await renderHook(() =>
      useSchemaForm(
        {
          first: { value: '', is: 'input', returnKeyType: 'next', rules: [{ required: true }] },
          second: { value: '', is: 'input' },
        },
        { errorDisplay: 'inline', focusFirstError: true },
      ),
    )
    result.current.registerRef('first', { focus: firstFocus })
    result.current.registerRef('second', { focus: secondFocus })
    expect(result.current.focusNextField('first')).toBe(true)
    expect(secondFocus).toHaveBeenCalledTimes(1)
    await act(async () => {
      await result.current.handleSubmit(jest.fn())()
    })
    expect(firstFocus).toHaveBeenCalledTimes(1)
  })

  it('maps SchemaRender declarations directly to Cell and uses placeholders for empty values', async () => {
    await render(
      <SchemaRender
        source={{ company: '' }}
        fields={[
          {
            key: 'company',
            label: 'Company',
            placeholder: 'Not provided',
            description: 'Profile detail',
            titleWidth: 96,
            align: 'left',
            numberOfLines: 1,
            ellipsizeMode: 'tail',
            clickable: true,
            arrow: true,
            border: false,
            disabled: true,
            cellProps: { testID: 'company-row', description: 'Nested description' },
          },
        ]}
      />,
    )
    const cell = screen.getByTestId('company-row')
    expect(cell.props.accessibilityState).toMatchObject({ disabled: true })
    expect(screen.getByText('Not provided')).toBeTruthy()
    expect(screen.getByText('Profile detail')).toBeTruthy()
    const display = screen.getByText('Not provided')
    expect(display.props.numberOfLines).toBe(1)
    expect(display.props.ellipsizeMode).toBe('tail')
    expect(screen.queryByText('Nested description')).toBeNull()
  })

  it('supports createSchemaForm custom component registration', () => {
    const created = createSchemaForm({ components: { customField: CustomField } })
    expect(created.SchemaForm).toBeDefined()
    expect(created.SchemaDialog).toBeDefined()
    const typedSchema = { image: { value: '', is: 'customField' } } satisfies Parameters<
      typeof created.useSchemaForm
    >[0]
    expect(typedSchema.image.is).toBe('customField')
  })

  it('exposes useSubmit with a submitting state and cancellation handling', async () => {
    const created = createSchemaForm()
    const onError = jest.fn()
    const utils = await renderHook(() => {
      const form = created.useSchemaForm({ id: { value: 1 } }, { onError })
      return {
        form,
        submitState: form.useSubmit(async () => {
          throw new FormCancelError()
        }),
      }
    })
    let release!: () => void
    let markReady!: () => void
    const ready = new Promise<void>((resolve) => {
      markReady = resolve
    })
    await act(async () => {
      const pending = utils.result.current.form.handleSubmit(
        () =>
          new Promise<void>((resolve) => {
            release = resolve
            markReady()
          }),
      )()
      await ready
      expect(utils.result.current.form.submitting).toBe(true)
      expect(release).toBeInstanceOf(Function)
      release()
      await pending
    })
    await act(async () => {
      await utils.result.current.submitState.submit()
    })
    expect(onError).not.toHaveBeenCalled()
  })

  it('keeps SchemaDialog open after validation fails and closes after a successful confirm', async () => {
    const onConfirm = jest.fn()
    const onVisibleChange = jest.fn()
    await render(
      <TsukiProvider scheme="light">
        <SchemaDialogHarness onConfirm={onConfirm} onVisibleChange={onVisibleChange} />
      </TsukiProvider>,
    )
    expect(screen.getByTestId('dialog-container')).toBeTruthy()
    await fireEvent.press(screen.getByTestId('dialog-confirm-button'))
    expect(screen.getByText('此项为必填项')).toBeTruthy()
    expect(screen.getByTestId('dialog-container')).toBeTruthy()
    expect(onVisibleChange).not.toHaveBeenCalledWith(false)
    await fireEvent.changeText(screen.getByPlaceholderText('Name'), 'Ada')
    await fireEvent.press(screen.getByTestId('dialog-confirm-button'))
    await waitFor(() => expect(onConfirm).toHaveBeenCalled())
    expect(onConfirm).toHaveBeenCalledWith({ name: 'Ada' })
    expect(onVisibleChange).toHaveBeenCalledWith(false)
  })
})
