import { describe, expect, it } from 'vitest'
import { inyectarMeta } from '../../../server/utils/meta-compartir'

const d = { titulo: 'Clase "1" <b>', descripcion: 'Resumen & más', imagen: 'https://x.test/m/a/1.jpg', ancho: 960, alto: 540, url: 'https://x.test/p/a/1/', sitio: 'Aula' }

describe('inyectarMeta', () => {
  it('agrega las etiquetas dentro del head, escapando el texto', () => {
    const r = inyectarMeta('<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>x</body></html>', d)
    expect(r).toContain('<head><title>Clase &quot;1&quot; &lt;b&gt;</title>')
    expect(r).toContain('property="og:image" content="https://x.test/m/a/1.jpg"')
    expect(r).toContain('content="Resumen &amp; más"')
    expect(r).toContain('<meta charset="utf-8"></head>')
  })
  it('no pisa lo que el archivo ya trae', () => {
    const r = inyectarMeta('<html><head><title>Mío</title><meta property="og:title" content="Propio"></head></html>', d)
    expect(r.match(/<title/g)).toHaveLength(1)
    expect(r.match(/og:title/g)).toHaveLength(1)
    expect(r).toContain('og:image')
  })
  it('sin head usa el html; sin ninguno lo deja igual', () => {
    expect(inyectarMeta('<html lang="es"><body></body></html>', d)).toMatch(/^<html lang="es"><title>/)
    expect(inyectarMeta('<p>fragmento</p>', d)).toBe('<p>fragmento</p>')
  })
  it('no confunde <header> con <head>', () => {
    const r = inyectarMeta('<html><body><header>hola</header></body></html>', d)
    expect(r).toMatch(/^<html><title>/)
  })
  it('agrega el viewport para el celular solo si falta', () => {
    expect(inyectarMeta('<html><head></head></html>', d)).toContain('name="viewport" content="width=device-width, initial-scale=1"')
    const propio = inyectarMeta('<html><head><meta name="viewport" content="width=1280"></head></html>', d)
    expect(propio.match(/name="viewport"/g)).toHaveLength(1)
    expect(propio).toContain('width=1280')
  })
})
