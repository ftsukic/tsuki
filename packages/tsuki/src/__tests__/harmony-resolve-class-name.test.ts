import { resolveClassName } from '../style/harmony/resolve-class-name'

describe('resolveClassName', () => {
  it('maps theme colors', () => {
    expect(resolveClassName('bg-tsuki-primary').view).toMatchObject({
      backgroundColor: '#165dff',
    })
    expect(resolveClassName('border-tsuki-border').view).toMatchObject({
      borderColor: '#e5e6eb',
    })
  })

  it('maps spacing, radius and gap', () => {
    expect(resolveClassName('p-4').view).toMatchObject({ padding: 16 })
    expect(resolveClassName('rounded-lg').view).toMatchObject({ borderRadius: 8 })
    expect(resolveClassName('gap-2').view).toMatchObject({ gap: 8 })
  })

  it('maps typography and opacity', () => {
    expect(resolveClassName('text-sm').text).toMatchObject({ fontSize: 14 })
    expect(resolveClassName('opacity-50').view).toMatchObject({ opacity: 0.5 })
  })

  it('merges multiple classes with later classes winning', () => {
    expect(resolveClassName('p-2 p-4').view).toMatchObject({ padding: 16 })
    expect(resolveClassName('text-tsuki-muted text-tsuki-primary').text).toMatchObject({
      color: '#165dff',
    })
  })

  it('applies slash opacity to color tokens', () => {
    expect(resolveClassName('bg-tsuki-primary/10').view).toMatchObject({
      backgroundColor: 'rgba(22, 93, 255, 0.1)',
    })
  })

  it('warns and ignores unsupported classes', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      expect(resolveClassName('bg-blue-500 p-4')).toEqual({
        view: { padding: 16 },
        text: {},
      })
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('bg-blue-500'))
    } finally {
      warn.mockRestore()
    }
  })

  it('returns empty styles for empty input', () => {
    expect(resolveClassName()).toEqual({ view: {}, text: {} })
    expect(resolveClassName('')).toEqual({ view: {}, text: {} })
  })
})
