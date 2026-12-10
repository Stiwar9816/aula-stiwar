import { describe, expect, it } from 'vitest'
import { esquemaMateria } from '../../../../shared/schemas/contenido'

const base = { slug: 'algoritmos-ii', nombre: 'Algoritmos II', descripcion: '', icono: 'codigo', color: 1 }

describe('esquemaMateria: unidades', () => {
  it('sigue valiendo sin unidades', () => {
    expect(esquemaMateria.safeParse(base).success).toBe(true)
  })

  it('recorta los nombres y conserva el orden', () => {
    expect(esquemaMateria.parse({ ...base, unidades: [' Unidad 1 ', 'Unidad 2'] }).unidades).toEqual(['Unidad 1', 'Unidad 2'])
  })

  it('rechaza nombres vacíos, muy largos o repetidos (sin importar mayúsculas)', () => {
    expect(esquemaMateria.safeParse({ ...base, unidades: [''] }).success).toBe(false)
    expect(esquemaMateria.safeParse({ ...base, unidades: ['x'.repeat(81)] }).success).toBe(false)
    expect(esquemaMateria.safeParse({ ...base, unidades: ['Unidad 1', 'unidad 1'] }).success).toBe(false)
  })

  it('admite hasta 30 unidades', () => {
    const treinta = Array.from({ length: 30 }, (_, i) => `U${i}`)
    expect(esquemaMateria.safeParse({ ...base, unidades: treinta }).success).toBe(true)
    expect(esquemaMateria.safeParse({ ...base, unidades: [...treinta, 'U30'] }).success).toBe(false)
  })
})
