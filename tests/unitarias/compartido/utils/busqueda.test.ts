import { describe, expect, it } from 'vitest'
import { buscar, normalizar } from '../../../../shared/utils/busqueda'
import type { EntradaBusqueda } from '../../../../shared/utils/busqueda'

const e = (tipo: EntradaBusqueda['tipo'], titulo: string, detalle = '', texto = ''): EntradaBusqueda => ({ tipo, titulo, detalle, texto, href: `/${titulo}` })

const indice = [
  e('clase', 'Recursión y pila de llamadas', 'Algoritmos II · Clase 3', 'cómo se apilan los marcos'),
  e('clase', 'Árboles binarios', 'Estructura de datos · Clase 5', 'recorridos en profundidad'),
  e('materia', 'Algoritmos II', 'Electiva', 'recursión, grafos y más'),
  e('ponencia', 'Vue.js: de la idea al impacto digital', 'Quibdó · 2026'),
  e('material', 'guia-de-comandos-git.pdf', 'Sistemas · Clase 1')
]

describe('normalizar', () => {
  it('quita tildes y mayúsculas', () => expect(normalizar('  ÁRBOLES   Binarios ')).toBe('arboles binarios'))
})

describe('buscar', () => {
  it('encuentra sin importar tildes ni mayúsculas', () => {
    expect(buscar(indice, 'recursion')[0]?.titulo).toBe('Recursión y pila de llamadas')
    expect(buscar(indice, 'ARBOLES')[0]?.titulo).toBe('Árboles binarios')
  })
  it('exige todas las palabras, en cualquier orden', () => {
    expect(buscar(indice, 'binarios arboles')).toHaveLength(1)
    expect(buscar(indice, 'arboles vue')).toEqual([])
  })
  it('pone primero lo que coincide en el título', () => {
    const r = buscar(indice, 'recursion')
    expect(r.map(x => x.tipo)).toEqual(['clase', 'materia'])
  })
  it('busca también en el detalle y el texto', () => {
    expect(buscar(indice, 'quibdo').map(x => x.tipo)).toEqual(['ponencia'])
    expect(buscar(indice, 'profundidad')[0]?.titulo).toBe('Árboles binarios')
  })
  it('no devuelve el texto interno y respeta el límite', () => {
    expect(buscar(indice, 'a', 2)).toHaveLength(2)
    expect(buscar(indice, 'recursion')[0]).not.toHaveProperty('texto')
  })
  it('una consulta vacía no devuelve nada', () => expect(buscar(indice, '   ')).toEqual([]))
})
