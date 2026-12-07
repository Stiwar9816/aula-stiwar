import { describe, expect, it } from 'vitest'
import { extraerJpegBase64, LIMITE_MINIATURA_BASE64 } from '../../../../shared/utils/miniatura'

describe('extraerJpegBase64', () => {
  it('quita el prefijo data: y devuelve el base64', () => {
    expect(extraerJpegBase64('data:image/jpeg;base64,/9j/4AAQSkZJRg==')).toBe('/9j/4AAQSkZJRg==')
    expect(extraerJpegBase64('/9j/4AAQ')).toBe('/9j/4AAQ')
  })
  it('rechaza lo que no es un JPEG', () => {
    expect(extraerJpegBase64('data:image/png;base64,iVBORw0KGgo=')).toBeNull()
    expect(extraerJpegBase64('hola')).toBeNull()
    expect(extraerJpegBase64(42)).toBeNull()
    expect(extraerJpegBase64('/9j/<script>')).toBeNull()
  })
  it('rechaza imágenes demasiado grandes', () => {
    expect(extraerJpegBase64('/9j/' + 'A'.repeat(LIMITE_MINIATURA_BASE64))).toBeNull()
  })
})
