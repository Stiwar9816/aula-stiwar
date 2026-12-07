import { describe, expect, it } from 'vitest'
import { esReciente, fechaCorta } from '../../../../shared/utils/fechas'

const hoy = new Date(2026, 11, 7, 15, 0)

describe('esReciente', () => {
  it('cuenta hoy y los seis días anteriores', () => {
    expect(esReciente('2026-12-07', hoy)).toBe(true)
    expect(esReciente('2026-12-01', hoy)).toBe(true)
    expect(esReciente('2026-11-30', hoy)).toBe(false)
  })
  it('una fecha futura o mal escrita no cuenta', () => {
    expect(esReciente('2026-12-08', hoy)).toBe(false)
    expect(esReciente('mañana', hoy)).toBe(false)
  })
})

describe('fechaCorta', () => {
  it('no se desfasa por la zona horaria', () => expect(fechaCorta('2026-03-14')).toMatch(/^14\b.*mar.*2026$/))
})
