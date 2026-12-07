import { describe, expect, it } from 'vitest'
import { esquemaPonencia } from '../../../../shared/schemas/contenido'

const base = { titulo: 'Predecir para decidir', resumen: '', estado: 'borrador' }

describe('esquemaPonencia', () => {
  it('acepta lo mínimo: título y estado', () => {
    expect(esquemaPonencia.safeParse(base).success).toBe(true)
  })

  it('convierte los campos vacíos del formulario en «sin dato»', () => {
    const r = esquemaPonencia.parse({ ...base, evento: '', lugar: '', anio: '', fecha: '', enlace: '', portada: '' })
    expect(r.evento).toBeUndefined()
    expect(r.anio).toBeUndefined()
    expect(r.fecha).toBeUndefined()
    expect(r.enlace).toBeUndefined()
  })

  it('lee el año que llega como texto', () => {
    expect(esquemaPonencia.parse({ ...base, anio: '2026' }).anio).toBe(2026)
  })

  it('si hay fecha y no año, el año sale de la fecha', () => {
    expect(esquemaPonencia.parse({ ...base, fecha: '2026-03-10' }).anio).toBe(2026)
  })

  it('si hay año y fecha, respeta el año escrito', () => {
    expect(esquemaPonencia.parse({ ...base, fecha: '2026-03-10', anio: '2025' }).anio).toBe(2025)
  })

  it('rechaza fechas que no existen', () => {
    expect(esquemaPonencia.safeParse({ ...base, fecha: '2026-02-31' }).success).toBe(false)
  })

  it('rechaza años absurdos', () => {
    expect(esquemaPonencia.safeParse({ ...base, anio: '1800' }).success).toBe(false)
    expect(esquemaPonencia.safeParse({ ...base, anio: '3000' }).success).toBe(false)
  })

  it('el enlace debe ser https', () => {
    const r = esquemaPonencia.safeParse({ ...base, enlace: 'http://slides.com/x' })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]?.message).toBe('El enlace debe empezar con https://')
  })

  it('exige título', () => {
    expect(esquemaPonencia.safeParse({ ...base, titulo: ' ' }).success).toBe(false)
  })
})
