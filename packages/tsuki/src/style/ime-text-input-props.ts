const UNSUPPORTED_IOS_IME_PROPS = [
  'blurOnSubmit',
  'disableFullscreenUI',
  'experimental_acceptDragAndDropTypes',
  'importantForAutofill',
  'inlineImageLeft',
  'inlineImagePadding',
  'returnKeyLabel',
  'textBreakStrategy',
  'underlineColorAndroid',
] as const

/** Removes Android-only props that the iOS IME-backed native view warns about. */
export function omitUnsupportedImeTextInputProps<T extends object>(props: T): T {
  const safeProps = { ...props }
  for (const key of UNSUPPORTED_IOS_IME_PROPS) {
    delete (safeProps as Record<string, unknown>)[key]
  }
  return safeProps
}
