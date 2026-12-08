import {
  FormValidationError,
  assignmentSchema,
  extractSchema,
  validateSchema,
  validateSchemaAsync,
  validateSchemaField,
} from '../engine'

describe('schema form engine', () => {
  it('validates required, pattern, custom rules and skips hidden fields', () => {
    const fields = {
      name: { value: '', rules: [{ required: true, message: 'Name required' }] },
      email: { value: 'bad', rules: [{ pattern: /^.+@.+$/, message: 'Invalid email' }] },
      hidden: { value: '', hidden: true, rules: [{ required: true }] },
    }
    expect(() => validateSchema(fields)).toThrow(FormValidationError)
    try {
      validateSchema(fields)
    } catch (error) {
      expect((error as FormValidationError).field).toBe('name')
      expect((error as FormValidationError).errors).toEqual({ name: 'Name required' })
    }
    fields.name.value = 'Ada'
    expect(() => validateSchema(fields, { collectAll: true })).toThrow('Invalid email')
    expect(validateSchemaField(fields, 'name')).toEqual({ name: 'Ada', email: 'bad' })
  })

  it('collects asynchronous validator errors and validates a single field', async () => {
    const fields = {
      code: {
        value: 'taken',
        rules: [{ validator: async (value: unknown) => value === 'ok' || 'Already used' }],
      },
      other: { value: '' },
    }
    await expect(validateSchemaAsync(fields)).rejects.toMatchObject({
      field: 'code',
      errors: { code: 'Already used' },
    })
    await expect(validateSchemaField(fields, 'code', { async: true })).rejects.toMatchObject({
      errors: { code: 'Already used' },
    })
    fields.code.value = 'ok'
    await expect(validateSchemaAsync(fields)).resolves.toEqual({ code: 'ok', other: '' })
  })

  it('extracts transformed fields, expands object values and excludes hidden fields', () => {
    const fields = {
      display: { value: 'A', get: (value: unknown) => ({ displayName: value, active: true }) },
      kept: { value: 2, get: (value: unknown) => ({ nested: value }), includeSelf: true },
      hidden: { value: 3, hidden: true },
    }
    expect(extractSchema(fields)).toEqual({ displayName: 'A', active: true, kept: { nested: 2 } })
    expect(extractSchema(fields, { excludeHidden: false }).hidden).toBe(3)
  })

  it('assigns fields through set hooks and supports direct mutation', () => {
    const fields = {
      fullName: {
        value: '',
        set: (source: Record<string, unknown>) => `${source.first} ${source.last}`,
      },
      age: {
        value: 1,
        set: (source: Record<string, unknown>, ctx: { field: { value?: unknown } }) => {
          ctx.field.value = source.age
        },
      },
    }
    assignmentSchema({ first: 'Ada', last: 'Lovelace', age: 36 }, fields)
    expect(fields.fullName.value).toBe('Ada Lovelace')
    expect(fields.age.value).toBe(36)
  })
})
