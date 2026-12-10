import { describe, expect, it } from 'vitest'
import { agruparPorUnidad } from '../../../../shared/utils/unidades'

const c = (numero: number, unidad: string | undefined, fecha = '2026-03-01') => ({ numero, unidad, fecha })

describe('agruparPorUnidad', () => {
  it('agrupa por unidad en el orden en que aparece cada una', () => {
    const r = agruparPorUnidad([c(1, 'Unidad 1'), c(2, 'Unidad 1'), c(3, 'Unidad 2'), c(4, 'Unidad 2')])
    expect(r.sueltas).toEqual([])
    expect(r.unidades.map(u => [u.nombre, u.clases.map(x => x.numero)])).toEqual([
      ['Unidad 1', [1, 2]],
      ['Unidad 2', [3, 4]]
    ])
  })

  it('las clases sin unidad quedan aparte, en su orden', () => {
    const r = agruparPorUnidad([c(1, undefined), c(2, 'Unidad 1'), c(3, '')])
    expect(r.sueltas.map(x => x.numero)).toEqual([1, 3])
    expect(r.unidades).toHaveLength(1)
  })

  it('une unidades repetidas aunque haya clases de otra entre medias, y no distingue espacios sobrantes', () => {
    const r = agruparPorUnidad([c(1, 'A'), c(2, 'B'), c(3, ' A ')])
    expect(r.unidades.map(u => [u.nombre, u.clases.map(x => x.numero)])).toEqual([['A', [1, 3]], ['B', [2]]])
  })

  it('abre la unidad de la clase con la fecha más reciente', () => {
    const r = agruparPorUnidad([c(1, 'A', '2026-03-01'), c(2, 'B', '2026-03-20'), c(3, 'B', '2026-03-10')])
    expect(r.abierta).toBe('B')
  })

  it('con empate de fecha gana la clase de número mayor', () => {
    expect(agruparPorUnidad([c(1, 'A'), c(2, 'B')]).abierta).toBe('B')
  })

  it('respeta el orden declarado y deja al final las que no están en la lista', () => {
    const r = agruparPorUnidad([c(1, 'Ensayo'), c(2, 'B'), c(3, 'A')], ['A', 'B'])
    expect(r.unidades.map(u => u.nombre)).toEqual(['A', 'B', 'Ensayo'])
  })

  it('una unidad declarada pero sin clases no aparece', () => {
    expect(agruparPorUnidad([c(1, 'B')], ['A', 'B']).unidades.map(u => u.nombre)).toEqual(['B'])
  })

  it('sin unidades no hay ninguna abierta', () => {
    expect(agruparPorUnidad([c(1, undefined)]).abierta).toBeUndefined()
    expect(agruparPorUnidad([]).unidades).toEqual([])
  })
})
