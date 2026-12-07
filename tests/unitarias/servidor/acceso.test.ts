import { describe, expect, it } from 'vitest'
import { credencialesValidas, limitadorIntentos } from '../../../server/utils/acceso'

const esperado = { correo: 'stiwar@ejemplo.co', clave: 'una-clave-larga-123' }

describe('credencialesValidas', () => {
  it('acepta correo y clave correctos', () => {
    expect(credencialesValidas({ ...esperado }, esperado)).toBe(true)
  })
  it('ignora mayúsculas y espacios en el correo, no en la clave', () => {
    expect(credencialesValidas({ correo: '  Stiwar@Ejemplo.co ', clave: esperado.clave }, esperado)).toBe(true)
    expect(credencialesValidas({ correo: esperado.correo, clave: esperado.clave.toUpperCase() }, esperado)).toBe(false)
  })
  it('rechaza si falla solo una de las dos', () => {
    expect(credencialesValidas({ correo: esperado.correo, clave: 'otra' }, esperado)).toBe(false)
    expect(credencialesValidas({ correo: 'otro@ejemplo.co', clave: esperado.clave }, esperado)).toBe(false)
  })
  it('rechaza largos distintos y vacíos sin lanzar error', () => {
    expect(credencialesValidas({ correo: '', clave: '' }, esperado)).toBe(false)
    expect(credencialesValidas({ correo: esperado.correo, clave: esperado.clave + 'x' }, esperado)).toBe(false)
  })
  it('no deja entrar si lo esperado está vacío', () => {
    expect(credencialesValidas({ correo: '', clave: '' }, { correo: '', clave: '' })).toBe(false)
  })
})

describe('limitadorIntentos', () => {
  it('bloquea al llegar al máximo de fallos', () => {
    const l = limitadorIntentos(5, 1000)
    for (let i = 0; i < 4; i++) l.fallo('ip', 0)
    expect(l.bloqueado('ip', 0)).toBe(false)
    l.fallo('ip', 0)
    expect(l.bloqueado('ip', 0)).toBe(true)
  })
  it('vuelve a permitir pasada la ventana', () => {
    const l = limitadorIntentos(2, 1000)
    l.fallo('ip', 0)
    l.fallo('ip', 0)
    expect(l.bloqueado('ip', 999)).toBe(true)
    expect(l.bloqueado('ip', 1001)).toBe(false)
  })
  it('separa por clave y se puede reiniciar', () => {
    const l = limitadorIntentos(1, 1000)
    l.fallo('a', 0)
    expect(l.bloqueado('b', 0)).toBe(false)
    l.reiniciar('a')
    expect(l.bloqueado('a', 0)).toBe(false)
  })
})
