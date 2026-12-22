import { assignmentSchema, extractSchema, isFieldHidden } from './engine'
import type { FormErrors, FormFieldSchema, FormSchema, FormValues } from './engine'

export type FormErrorDisplay = 'toast' | 'inline' | 'both'

export interface FormFieldFocusable {
  focus?: () => void
}

export interface SchemaFormStore {
  fields: FormSchema
  errors: FormErrors
  submitting: boolean
  subscribeField: (key: string, listener: () => void) => () => void
  subscribeLayout: (listener: () => void) => () => void
  subscribeSubmitting: (listener: () => void) => () => void
  getFieldVersion: (key: string) => number
  getLayoutVersion: () => number
  getSubmittingVersion: () => number
  isHidden: (key: string) => boolean
  isDisabled: (key: string) => boolean
  setValue: (key: string, value: unknown) => void
  setValues: (values: Partial<FormValues>) => void
  setField: (key: string, patch: Partial<FormFieldSchema>) => void
  getValue: (key: string) => unknown
  getValues: () => FormValues
  assign: (source: FormValues) => void
  reset: () => void
  clearErrors: (key?: string) => void
  setErrors: (errors: FormErrors) => void
  setSubmitting: (value: boolean) => void
  extract: (options?: { excludeHidden?: boolean }) => FormValues
  registerRef: (key: string, ref: FormFieldFocusable | null) => void
  focusField: (key: string) => boolean
  focusNextField: (key: string) => boolean
}

function shallowObjectEqual(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const ak = Object.keys(a)
  const bk = Object.keys(b)
  return ak.length === bk.length && ak.every((key) => Object.is(a[key], b[key]))
}

export function createSchemaFormStore(fields: FormSchema): SchemaFormStore {
  const snapshot = Object.fromEntries(
    Object.entries(fields).map(([key, field]) => [key, field.value]),
  )
  const versions = new Map<string, number>()
  const listeners = new Map<string, Set<() => void>>()
  const layoutListeners = new Set<() => void>()
  const submittingListeners = new Set<() => void>()
  const fieldRefs = new Map<string, FormFieldFocusable>()
  let layoutVersion = 0
  let submittingVersion = 0
  let isSubmitting = false
  const errors: FormErrors = {}
  const notifyField = (key: string) => {
    versions.set(key, (versions.get(key) ?? 0) + 1)
    listeners.get(key)?.forEach((listener) => listener())
  }
  const visibility = () =>
    Object.fromEntries(
      Object.keys(fields).map((key) => [
        key,
        !isFieldHidden(fields[key]!, {
          fields,
          field: fields[key]!,
          key,
          values: Object.fromEntries(
            Object.entries(fields).map(([name, item]) => [name, item.value]),
          ),
        }),
      ]),
    )
  let previousVisibility = visibility()
  const disabledFor = (key: string) => {
    const field = fields[key]!
    const ctx = {
      fields,
      field,
      key,
      values: Object.fromEntries(Object.entries(fields).map(([name, item]) => [name, item.value])),
    }
    return typeof field.disabled === 'function' ? field.disabled(ctx) : Boolean(field.disabled)
  }
  let previousDisabled = Object.fromEntries(
    Object.keys(fields).map((key) => [key, disabledFor(key)]),
  )
  const notifyChanges = (keys: string[]) => {
    const nextVisibility = visibility()
    const nextDisabled = Object.fromEntries(
      Object.keys(fields).map((key) => [key, disabledFor(key)]),
    )
    for (const key of keys) notifyField(key)
    for (const key of Object.keys(fields)) {
      if (
        previousVisibility[key] !== nextVisibility[key] ||
        previousDisabled[key] !== nextDisabled[key]
      )
        notifyField(key)
    }
    if (!shallowObjectEqual(previousVisibility, nextVisibility)) {
      layoutVersion++
      layoutListeners.forEach((listener) => listener())
    }
    previousVisibility = nextVisibility
    previousDisabled = nextDisabled
  }
  const store: SchemaFormStore = {
    fields,
    errors,
    submitting: false,
    subscribeField(key, listener) {
      let set = listeners.get(key)
      if (!set) listeners.set(key, (set = new Set()))
      set.add(listener)
      return () => {
        set!.delete(listener)
        if (!set!.size) listeners.delete(key)
      }
    },
    subscribeLayout(listener) {
      layoutListeners.add(listener)
      return () => layoutListeners.delete(listener)
    },
    subscribeSubmitting(listener) {
      submittingListeners.add(listener)
      return () => submittingListeners.delete(listener)
    },
    getFieldVersion(key) {
      return versions.get(key) ?? 0
    },
    getLayoutVersion() {
      return layoutVersion
    },
    getSubmittingVersion() {
      return submittingVersion
    },
    isHidden(key) {
      const field = fields[key]
      return !field || isFieldHidden(field, { fields, field, key, values: store.getValues() })
    },
    isDisabled(key) {
      const field = fields[key]
      if (!field) return false
      const ctx = { fields, field, key, values: store.getValues() }
      return typeof field.disabled === 'function' ? field.disabled(ctx) : Boolean(field.disabled)
    },
    setValue(key, value) {
      if (!fields[key]) return
      fields[key]!.value = value
      notifyChanges([key])
    },
    setValues(values) {
      const keys: string[] = []
      for (const [key, value] of Object.entries(values))
        if (fields[key]) {
          fields[key]!.value = value
          keys.push(key)
        }
      notifyChanges(keys)
    },
    setField(key, patch) {
      if (!fields[key]) fields[key] = { ...patch }
      else Object.assign(fields[key]!, patch)
      notifyChanges([key])
    },
    getValue(key) {
      return fields[key]?.value
    },
    getValues() {
      return Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value]))
    },
    assign(source) {
      assignmentSchema(source, fields)
      notifyChanges(Object.keys(fields))
    },
    reset() {
      for (const [key, value] of Object.entries(snapshot))
        if (fields[key]) fields[key]!.value = value
      Object.keys(errors).forEach((key) => delete errors[key])
      notifyChanges(Object.keys(fields))
    },
    clearErrors(key) {
      const keys = key ? [key] : Object.keys(errors)
      for (const item of keys) delete errors[item]
      keys.forEach(notifyField)
    },
    setErrors(next) {
      const keys = new Set([...Object.keys(errors), ...Object.keys(next)])
      for (const key of Object.keys(errors)) delete errors[key]
      Object.assign(errors, next)
      keys.forEach(notifyField)
    },
    setSubmitting(value) {
      if (isSubmitting === value) return
      isSubmitting = value
      store.submitting = value
      submittingVersion++
      submittingListeners.forEach((listener) => listener())
    },
    extract(options) {
      return extractSchema(fields, options)
    },
    registerRef(key, ref) {
      if (ref) fieldRefs.set(key, ref)
      else fieldRefs.delete(key)
    },
    focusField(key) {
      const field = fields[key]
      const ref = fieldRefs.get(key)
      if (!field || !ref?.focus || store.isHidden(key) || store.isDisabled(key)) return false
      ref.focus()
      return true
    },
    focusNextField(key) {
      const names = Object.keys(fields)
      const start = names.indexOf(key)
      for (const name of names.slice(start < 0 ? 0 : start + 1))
        if (store.focusField(name)) return true
      return false
    },
  }
  return store
}
