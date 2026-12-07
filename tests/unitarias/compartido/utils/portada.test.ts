import { describe, expect, it } from 'vitest'
import type { Presentacion } from '../../../../shared/types/contenido'
import { leerClaseGuardada, recientes, resolverUltima } from '../../../../shared/utils/portada'

function clase(materia: string, numero: number, fecha: string, estado: Presentacion['estado'] = 'publicada'): Presentacion {
  return { materia, numero, titulo: `${materia} ${numero}`, resumen: 'resumen', fecha, estado }
}

describe('recientes', () => {
  it('devuelve solo publicadas, de la fecha más nueva a la más vieja', () => {
    const lista = [
      clase('a', 1, '2026-03-01'),
      clase('a', 2, '2026-03-14'),
      clase('b', 1, '2026-02-20'),
      clase('b', 2, '2026-04-01', 'borrador')
    ]
    expect(recientes(lista).map(c => `${c.materia}${c.numero}`)).toEqual(['a2', 'a1', 'b1'])
  })

  it('limita a 4 por defecto y respeta un límite distinto', () => {
    const lista = ['01', '02', '03', '04', '05', '06'].map((d, i) => clase('a', i + 1, `2026-03-${d}`))
    expect(recientes(lista)).toHaveLength(4)
    expect(recientes(lista, 2)).toHaveLength(2)
  })

  it('desempata por número mayor y luego por materia', () => {
    const lista = [clase('b', 2, '2026-03-10'), clase('a', 1, '2026-03-10'), clase('a', 2, '2026-03-10')]
    expect(recientes(lista).map(c => `${c.materia}${c.numero}`)).toEqual(['a2', 'b2', 'a1'])
  })

  it('devuelve [] si no hay publicadas', () => {
    expect(recientes([])).toEqual([])
    expect(recientes([clase('a', 1, '2026-03-01', 'borrador')])).toEqual([])
  })

  it('no modifica el arreglo original', () => {
    const lista = [clase('a', 1, '2026-03-01'), clase('a', 2, '2026-03-14')]
    recientes(lista)
    expect(lista.map(c => c.numero)).toEqual([1, 2])
  })
})

describe('leerClaseGuardada', () => {
  it('lee un valor válido', () => {
    expect(leerClaseGuardada('{"materia":"algoritmos-ii","numero":3}')).toEqual({ materia: 'algoritmos-ii', numero: 3 })
  })

  it.each([
    null,
    '',
    'no es json',
    '[]',
    '{"materia":"../x","numero":3}',
    '{"materia":"a","numero":"3"}',
    '{"materia":"a","numero":0}',
    '{"materia":"a","numero":2.5}',
    '{"numero":3}'
  ])('ignora %j', (valor) => {
    expect(leerClaseGuardada(valor)).toBeNull()
  })
})

describe('resolverUltima', () => {
  const lista = [clase('a', 1, '2026-03-01'), clase('a', 2, '2026-03-14', 'borrador')]

  it('devuelve la clase publicada que coincide', () => {
    expect(resolverUltima({ materia: 'a', numero: 1 }, lista)).toEqual(lista[0])
  })

  it('devuelve null si es borrador', () => {
    expect(resolverUltima({ materia: 'a', numero: 2 }, lista)).toBeNull()
  })

  it('devuelve null si ya no existe', () => {
    expect(resolverUltima({ materia: 'z', numero: 9 }, lista)).toBeNull()
  })

  it('devuelve null si no hay nada guardado', () => {
    expect(resolverUltima(null, lista)).toBeNull()
  })
})
