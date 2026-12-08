import { describe, expect, it, vi } from 'vitest'
import { revalidarRutas, rutasAfectadas } from '../../../server/utils/revalidar'

describe('rutasAfectadas', () => {
  it('siempre incluye la portada y su payload', () => {
    expect(rutasAfectadas({})).toEqual(['/', '/_payload.json'])
  })

  it('suma la página de cada materia y la de ponencias cuando corresponde', () => {
    const rutas = rutasAfectadas({ materias: ['algoritmos-ii'], ponencias: true })
    expect(rutas).toEqual([
      '/', '/_payload.json',
      '/materias/algoritmos-ii', '/materias/algoritmos-ii/_payload.json',
      '/ponencias', '/ponencias/_payload.json'
    ])
  })

  it('no repite rutas si la materia llega dos veces', () => {
    const rutas = rutasAfectadas({ materias: ['a', 'a'] })
    expect(rutas.filter(r => r === '/materias/a')).toHaveLength(1)
  })

  it('escapa el identificador para que no se salga de la ruta', () => {
    expect(rutasAfectadas({ materias: ['a/../b'] })).toContain('/materias/a%2F..%2Fb')
  })
})

describe('revalidarRutas', () => {
  const ok = () => Promise.resolve(new Response(null, { status: 200 }))

  it('pide cada ruta con la cabecera de revalidación', async () => {
    const fetcher = vi.fn(ok)
    await revalidarRutas('https://auloteca.test', ['/', '/ponencias'], 'x'.repeat(32), fetcher)
    expect(fetcher).toHaveBeenCalledTimes(2)
    const [url, init] = fetcher.mock.calls[0]!
    expect(String(url)).toBe('https://auloteca.test/')
    expect((init as RequestInit).headers).toEqual({ 'x-prerender-revalidate': 'x'.repeat(32) })
  })

  it('sin token no hace ninguna petición', async () => {
    const fetcher = vi.fn(ok)
    expect(await revalidarRutas('https://auloteca.test', ['/'], '', fetcher)).toBe(0)
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('devuelve cuántas fallaron y sigue con las demás', async () => {
    const fetcher = vi.fn()
      .mockRejectedValueOnce(new Error('red caída'))
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
    expect(await revalidarRutas('https://auloteca.test', ['/a', '/b', '/c'], 'x'.repeat(32), fetcher)).toBe(2)
    expect(fetcher).toHaveBeenCalledTimes(3)
  })
})
