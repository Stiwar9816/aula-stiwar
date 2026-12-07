import { describe, expect, it } from 'vitest'
import { esSlugValido, LIMITE_HTML_BYTES, siguienteNumero, slugificar, validarHtml } from '../../../../shared/utils/validacion'
import { esquemaMateria, esquemaPresentacionEditable } from '../../../../shared/schemas/contenido'

describe('slugificar', () => {
  it('pasa a minúsculas y une con guiones', () => {
    expect(slugificar('Estructura de Datos II')).toBe('estructura-de-datos-ii')
  })
  it('quita tildes y eñes', () => {
    expect(slugificar('Programación Ñandú')).toBe('programacion-nandu')
  })
  it('no deja rutas ni símbolos', () => {
    expect(slugificar('../x')).toBe('x')
    expect(slugificar('¡¡¿?!!')).toBe('')
  })
  it('limita a 60 caracteres sin guion al final', () => {
    const slug = slugificar('a'.repeat(59) + ' bbb')
    expect(slug.length).toBeLessThanOrEqual(60)
    expect(slug.endsWith('-')).toBe(false)
  })
})

describe('esSlugValido', () => {
  it.each(['algoritmos-ii', 'a', 'electiva-3'])('acepta %s', (s) => {
    expect(esSlugValido(s)).toBe(true)
  })
  it.each(['Algoritmos', 'a--b', '-a', 'a-', '../x', '', 'a'.repeat(61)])('rechaza %j', (s) => {
    expect(esSlugValido(s)).toBe(false)
  })
})

describe('validarHtml', () => {
  it('acepta un documento HTML', () => {
    expect(validarHtml('<!DOCTYPE html><html><body>hola</body></html>')).toEqual({ ok: true })
    expect(validarHtml('<HTML><BODY>x</BODY></HTML>')).toEqual({ ok: true })
  })
  it.each(['', '   ', 'solo texto', '{"a":1}'])('rechaza %j', (texto) => {
    expect(validarHtml(texto).ok).toBe(false)
  })
  it('mide el límite en bytes, no en caracteres', () => {
    const base = '<html>'
    const justo = base + 'a'.repeat(LIMITE_HTML_BYTES - base.length)
    expect(validarHtml(justo).ok).toBe(true)
    const dosBytes = base + 'ñ'.repeat(Math.ceil((LIMITE_HTML_BYTES - base.length) / 2) + 1)
    expect(validarHtml(dosBytes).ok).toBe(false)
  })
})

describe('siguienteNumero', () => {
  it('empieza en 1', () => {
    expect(siguienteNumero([])).toBe(1)
  })
  it('usa el máximo más uno, aunque haya huecos', () => {
    expect(siguienteNumero([1, 2, 5])).toBe(6)
  })
})

describe('esquemas', () => {
  const clase = { titulo: 'Recursión', resumen: 'Pila de llamadas', fecha: '2026-03-14', estado: 'publicada' }
  it('acepta una clase válida y recorta espacios', () => {
    const r = esquemaPresentacionEditable.safeParse({ ...clase, titulo: '  Recursión  ' })
    expect(r.success && r.data.titulo).toBe('Recursión')
  })
  it('rechaza una fecha que no existe', () => {
    expect(esquemaPresentacionEditable.safeParse({ ...clase, fecha: '2026-02-30' }).success).toBe(false)
  })
  it('rechaza un título de solo espacios', () => {
    expect(esquemaPresentacionEditable.safeParse({ ...clase, titulo: '   ' }).success).toBe(false)
  })
  it('valida la materia', () => {
    const m = { slug: 'algoritmos-ii', nombre: 'Algoritmos II', descripcion: 'x', icono: 'codigo', color: 1 }
    expect(esquemaMateria.safeParse(m).success).toBe(true)
    expect(esquemaMateria.safeParse({ ...m, color: 6 }).success).toBe(false)
    expect(esquemaMateria.safeParse({ ...m, icono: 'inexistente' }).success).toBe(false)
  })
})
