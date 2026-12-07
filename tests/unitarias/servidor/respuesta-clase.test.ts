import { describe, expect, it } from 'vitest'
import { cabecerasClase } from '../../../server/utils/respuesta-clase'

describe('cabecerasClase', () => {
  const fecha = new Date('2026-03-14T15:00:00Z')

  it('trae las cabeceras de seguridad y de caché', () => {
    const h = cabecerasClase(fecha)
    expect(h['Content-Type']).toBe('text/html; charset=utf-8')
    expect(h['Content-Security-Policy']).toBe('sandbox allow-scripts')
    expect(h['Cache-Control']).toBe('public, s-maxage=300, stale-while-revalidate=86400')
    expect(h['X-Content-Type-Options']).toBe('nosniff')
    expect(h['Last-Modified']).toBe('Sat, 14 Mar 2026 15:00:00 GMT')
  })

  it('el ETag cambia con la fecha y es igual si la fecha es igual', () => {
    const otra = new Date('2026-03-14T15:00:01Z')
    expect(cabecerasClase(fecha).ETag).toBe(cabecerasClase(new Date(fecha)).ETag)
    expect(cabecerasClase(fecha).ETag).not.toBe(cabecerasClase(otra).ETag)
  })
})
