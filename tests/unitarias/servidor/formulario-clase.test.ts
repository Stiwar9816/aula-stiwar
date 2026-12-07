import { describe, expect, it } from 'vitest'
import { leerFormularioClase } from '../../../server/utils/formulario-clase'
import { LIMITE_HTML_BYTES } from '../../../shared/utils/validacion'

const campo = (name: string, valor: string) => ({ name, data: Buffer.from(valor) })
const archivo = (contenido: string | Buffer, filename = 'clase.html') => ({
  name: 'archivo', filename, data: Buffer.isBuffer(contenido) ? contenido : Buffer.from(contenido)
})
const HTML = '<!DOCTYPE html><html><body>hola</body></html>'

describe('leerFormularioClase', () => {
  it('lee los campos recortados y el archivo HTML', () => {
    const r = leerFormularioClase([campo('titulo', '  Recursión '), campo('estado', 'borrador'), archivo(HTML)])
    expect(r.campos).toEqual({ titulo: 'Recursión', estado: 'borrador' })
    expect(r.html).toBe(HTML)
  })

  it('sin archivo, html queda sin definir', () => {
    expect(leerFormularioClase([campo('titulo', 'x')]).html).toBeUndefined()
  })

  it('el navegador manda una parte vacía sin nombre de archivo cuando no se eligió nada', () => {
    const r = leerFormularioClase([campo('titulo', 'x'), { name: 'archivo', filename: '', data: Buffer.alloc(0) }])
    expect(r.html).toBeUndefined()
  })

  it('rechaza un archivo vacío', () => {
    expect(() => leerFormularioClase([archivo('')])).toThrow(/0 bytes/)
  })

  it('rechaza un archivo de más de 4 MB', () => {
    const grande = '<html>' + 'a'.repeat(LIMITE_HTML_BYTES)
    expect(() => leerFormularioClase([archivo(grande)])).toThrow(/pesa 4,0 MB/)
  })

  it('rechaza un binario que no es UTF-8 (una imagen con extensión .html)', () => {
    const png = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0xFF, 0xFE])
    expect(() => leerFormularioClase([archivo(png)])).toThrow(/por dentro es una imagen PNG/)
  })

  it('rechaza texto que no es HTML', () => {
    expect(() => leerFormularioClase([archivo('hola mundo', 'nota.html')])).toThrow(/no aparece <!DOCTYPE html>/)
  })
})

describe('mensajes por tipo de archivo', () => {
  it('dice cuando no es .html', () => {
    expect(() => leerFormularioClase([archivo('x', 'clase.pdf')])).toThrow(/es un PDF, no una página web/)
  })
})
