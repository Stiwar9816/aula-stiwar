import { describe, expect, it } from 'vitest'
import { anioDeFecha, detallePonencia, esUrlHttps, esSlugReservado, rutaPonencia } from '../../../../shared/utils/ponencia'

describe('esUrlHttps', () => {
  it('acepta enlaces https', () => {
    expect(esUrlHttps('https://slides.com/stiwar_asprilla/vuejs')).toBe(true)
  })
  it('rechaza http, javascript: y texto suelto', () => {
    expect(esUrlHttps('http://slides.com/x')).toBe(false)
    expect(esUrlHttps('javascript:alert(1)')).toBe(false)
    expect(esUrlHttps('slides.com/x')).toBe(false)
    expect(esUrlHttps('')).toBe(false)
  })
})

describe('esSlugReservado', () => {
  it('reserva los nombres que chocan con rutas del sitio', () => {
    expect(esSlugReservado('ponencias')).toBe(true)
    expect(esSlugReservado('admin')).toBe(true)
    expect(esSlugReservado('algoritmos-ii')).toBe(false)
  })
})

describe('anioDeFecha', () => {
  it('toma el año de una fecha AAAA-MM-DD', () => {
    expect(anioDeFecha('2026-03-10')).toBe(2026)
  })
})

describe('detallePonencia', () => {
  it('junta solo lo que existe, en orden evento, lugar, año', () => {
    expect(detallePonencia({ evento: 'Congreso', lugar: 'Quibdó', anio: 2026 })).toBe('Congreso · Quibdó · 2026')
    expect(detallePonencia({ lugar: 'Quibdó', anio: 2026 })).toBe('Quibdó · 2026')
    expect(detallePonencia({})).toBe('')
  })
})

describe('rutaPonencia', () => {
  it('usa el HTML propio si lo hay', () => {
    expect(rutaPonencia({ slug: 'vue', tieneHtml: true, enlace: 'https://slides.com/x' })).toEqual({ href: '/p/ponencias/vue/', externa: false })
  })
  it('si solo hay enlace, abre el externo', () => {
    expect(rutaPonencia({ slug: 'vue', tieneHtml: false, enlace: 'https://slides.com/x' })).toEqual({ href: 'https://slides.com/x', externa: true })
  })
  it('sin ninguno, devuelve null', () => {
    expect(rutaPonencia({ slug: 'vue', tieneHtml: false })).toBeNull()
  })
})
