import { useCallback, useRef, useSyncExternalStore } from 'react'
import type { FormErrors, FormSchema, FormValues, FormValidationOptions } from './engine'
import {
  formatFormError,
  isFormCancelError,
  validateSchema,
  validateSchemaAsync,
  validateSchemaField,
} from './engine'
import { useFormConfig } from './context'
import { createSchemaFormStore } from './store'
import type { FormErrorDisplay, SchemaFormStore } from './store'
import { useToast } from '../toast/useToast'

export interface UseSchemaFormOptions {
  onError?: (error: unknown) => void
  errorDisplay?: FormErrorDisplay
  validateOptions?: FormValidationOptions
  focusFirstError?: boolean
}

export interface SchemaFormInstance extends SchemaFormStore {
  errorDisplay: FormErrorDisplay
  reportError: (error: unknown, onError?: (error: unknown) => void) => void
  validate: (options?: FormValidationOptions) => FormValues
  validateAsync: (options?: FormValidationOptions) => Promise<FormValues>
  validateField: (key: string) => FormValues
  handleSubmit: <T>(
    onValid: (values: FormValues) => T | Promise<T>,
    onError?: (error: unknown) => void,
  ) => (event?: unknown) => Promise<T | undefined>
}

export function useSchemaForm(
  schema: FormSchema | (() => FormSchema),
  options: UseSchemaFormOptions = {},
): SchemaFormInstance {
  const config = useFormConfig()
  const storeRef = useRef<SchemaFormStore | null>(null)
  if (!storeRef.current)
    storeRef.current = createSchemaFormStore(typeof schema === 'function' ? schema() : schema)
  const store = storeRef.current
  const optionsRef = useRef(options)
  optionsRef.current = options
  const configRef = useRef(config)
  configRef.current = config
  const toast = useToast()
  const toastRef = useRef(toast)
  toastRef.current = toast

  const handleError = useCallback((error: unknown, callback?: (error: unknown) => void) => {
    if (isFormCancelError(error)) return
    const handler = callback ?? optionsRef.current.onError ?? configRef.current.onError
    if (handler) {
      handler(error)
      return
    }
    if (optionsRef.current.errorDisplay === 'inline' || configRef.current.errorDisplay === 'inline')
      return
    try {
      toastRef.current?.fail({ message: formatFormError(error) })
    } catch {
      /* no active Tsuki root */
    }
  }, [])
  const focusValidationError = useCallback(
    (error: unknown) => {
      if (!optionsRef.current.focusFirstError || !error || typeof error !== 'object') return
      const field = (error as { field?: unknown }).field
      if (typeof field === 'string') store.focusField(field)
    },
    [store],
  )
  const validate = useCallback(
    (nextOptions?: FormValidationOptions) => {
      store.clearErrors()
      try {
        return validateSchema(store.fields, nextOptions ?? optionsRef.current.validateOptions)
      } catch (error) {
        focusValidationError(error)
        if (error && typeof error === 'object' && 'errors' in error)
          store.setErrors((error as { errors: FormErrors }).errors)
        throw error
      }
    },
    [focusValidationError, store],
  )
  const validateAsync = useCallback(
    async (nextOptions?: FormValidationOptions) => {
      store.clearErrors()
      try {
        return await validateSchemaAsync(
          store.fields,
          nextOptions ?? optionsRef.current.validateOptions,
        )
      } catch (error) {
        focusValidationError(error)
        if (error && typeof error === 'object' && 'errors' in error)
          store.setErrors((error as { errors: FormErrors }).errors)
        throw error
      }
    },
    [focusValidationError, store],
  )
  const validateField = useCallback(
    (key: string) => {
      store.clearErrors(key)
      try {
        return validateSchemaField(store.fields, key)
      } catch (error) {
        focusValidationError(error)
        if (error && typeof error === 'object' && 'errors' in error)
          store.setErrors((error as { errors: FormErrors }).errors)
        throw error
      }
    },
    [focusValidationError, store],
  )
  const handleSubmit = useCallback(
    <T>(onValid: (values: FormValues) => T | Promise<T>, onError?: (error: unknown) => void) =>
      async (_event?: unknown): Promise<T | undefined> => {
        if (store.submitting) return undefined
        store.setSubmitting(true)
        try {
          const payload = await validateAsync()
          return await onValid(payload)
        } catch (error) {
          handleError(error, onError)
          return undefined
        } finally {
          store.setSubmitting(false)
        }
      },
    [handleError, store, validateAsync],
  )

  return Object.assign(store, {
    validate,
    validateAsync,
    validateField,
    handleSubmit,
    errorDisplay: options.errorDisplay ?? config.errorDisplay ?? 'toast',
    reportError: handleError,
  })
}

export function useFormFieldVersion(store: SchemaFormStore, key: string): number {
  return useSyncExternalStore(
    (listener) => store.subscribeField(key, listener),
    () => store.getFieldVersion(key),
    () => 0,
  )
}

export function useFormLayoutVersion(store: SchemaFormStore): number {
  return useSyncExternalStore(store.subscribeLayout, store.getLayoutVersion, () => 0)
}

export function useSubmit<T>(
  onValid: (values: FormValues) => T | Promise<T>,
  onError?: (error: unknown) => void,
  form?: SchemaFormInstance,
) {
  const localRef = useRef(form)
  if (form) localRef.current = form
  const submitting = useSyncExternalStore(
    (listener) => localRef.current?.subscribeSubmitting(listener) ?? (() => undefined),
    () => localRef.current?.getSubmittingVersion() ?? 0,
    () => 0,
  )
  const submitRef = useRef<(() => Promise<T | undefined>) | null>(null)
  submitRef.current = localRef.current?.handleSubmit(onValid, onError) ?? null
  return {
    submitting: Boolean(submitting && localRef.current?.submitting),
    submit: useCallback(() => submitRef.current?.(), []),
  }
}
