import { describe, expect, it } from 'vitest'
import { esquemaPresentacionEditable } from '../../../../shared/schemas/contenido'

const base = { titulo: 'Recursión', resumen: '', fecha: '2026-03-14', estado: 'borrador' }

describe('esquemaPresentacionEditable: unidad y videos', () => {
  it('sigue aceptando una clase sin unidad ni videos', () => {
    const r = esquemaPresentacionEditable.safeParse(base)
    expect(r.success).toBe(true)
  })

  it('recorta la unidad y deja pasar una vacía (significa «sin unidad»)', () => {
    expect(esquemaPresentacionEditable.parse({ ...base, unidad: '  Unidad 1  ' }).unidad).toBe('Unidad 1')
    expect(esquemaPresentacionEditable.parse({ ...base, unidad: '' }).unidad).toBe('')
  })

  it('rechaza una unidad de más de 80 caracteres', () => {
    expect(esquemaPresentacionEditable.safeParse({ ...base, unidad: 'x'.repeat(81) }).success).toBe(false)
  })

  it('lee los videos desde el JSON que manda el formulario', () => {
    const videos = JSON.stringify([{ titulo: ' Resumen ', url: 'https://youtu.be/dQw4w9WgXcQ' }])
    expect(esquemaPresentacionEditable.parse({ ...base, videos }).videos).toEqual([{ titulo: 'Resumen', url: 'https://youtu.be/dQw4w9WgXcQ' }])
  })

  it('acepta videos sin título', () => {
    const r = esquemaPresentacionEditable.parse({ ...base, videos: [{ url: 'https://vimeo.com/123456789' }] })
    expect(r.videos).toEqual([{ titulo: '', url: 'https://vimeo.com/123456789' }])
  })

  it('rechaza enlaces que no sean https', () => {
    const r = esquemaPresentacionEditable.safeParse({ ...base, videos: [{ titulo: 'x', url: 'http://youtu.be/dQw4w9WgXcQ' }] })
    expect(r.success).toBe(false)
  })

  it('rechaza más de 8 videos y un JSON roto', () => {
    const muchos = Array.from({ length: 9 }, () => ({ titulo: '', url: 'https://youtu.be/dQw4w9WgXcQ' }))
    expect(esquemaPresentacionEditable.safeParse({ ...base, videos: muchos }).success).toBe(false)
    expect(esquemaPresentacionEditable.safeParse({ ...base, videos: '[{roto' }).success).toBe(false)
  })

  it('con partial, un cambio de estado suelto no exige nada más', () => {
    expect(esquemaPresentacionEditable.partial().safeParse({ estado: 'publicada' }).success).toBe(true)
  })
})
