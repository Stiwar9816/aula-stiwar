import { describe, expect, it } from 'vitest'
import { esHostPublico, extraerDatosEnlace } from '../../../server/utils/datos-enlace'

const BASE = 'https://slides.com/stiwar_asprilla/vuejs'

describe('extraerDatosEnlace', () => {
  it('lee título, descripción e imagen de las etiquetas og', () => {
    const html = `<head>
      <meta property="og:title" content="Vue.js: De la Idea al Impacto Digital">
      <meta property="og:description" content="Introducción a VueJS">
      <meta property="og:image" content="https://media.slid.es/thumbnails/abc/thumb.jpg?1748659160">
    </head>`
    expect(extraerDatosEnlace(html, BASE)).toEqual({
      titulo: 'Vue.js: De la Idea al Impacto Digital',
      resumen: 'Introducción a VueJS',
      portada: 'https://media.slid.es/thumbnails/abc/thumb.jpg?1748659160'
    })
  })

  it('acepta el atributo content antes que property y comillas simples', () => {
    const html = `<meta content='Hola &amp; adiós' property='og:title'>`
    expect(extraerDatosEnlace(html, BASE).titulo).toBe('Hola & adiós')
  })

  it('si no hay og:title usa <title>, y si no hay og:description usa la descripción normal', () => {
    const html = `<title> Mi charla </title><meta name="description" content="De qué trata">`
    expect(extraerDatosEnlace(html, BASE)).toEqual({ titulo: 'Mi charla', resumen: 'De qué trata' })
  })

  it('resuelve una imagen relativa contra el enlace', () => {
    const html = `<meta property="og:image" content="/img/portada.png">`
    expect(extraerDatosEnlace(html, BASE).portada).toBe('https://slides.com/img/portada.png')
  })

  it('descarta una imagen que no sea https', () => {
    const html = `<meta property="og:image" content="http://sitio.com/a.png"><meta property="og:image" content="javascript:alert(1)">`
    expect(extraerDatosEnlace(html, BASE).portada).toBeUndefined()
  })

  it('recorta títulos y resúmenes a los máximos del formulario', () => {
    const largo = 'a'.repeat(500)
    const r = extraerDatosEnlace(`<meta property="og:title" content="${largo}"><meta property="og:description" content="${largo}">`, BASE)
    expect(r.titulo).toHaveLength(120)
    expect(r.resumen).toHaveLength(280)
  })

  it('devuelve un objeto vacío si no hay nada', () => {
    expect(extraerDatosEnlace('<html></html>', BASE)).toEqual({})
  })
})

describe('esHostPublico', () => {
  it('acepta nombres de sitios públicos', () => {
    expect(esHostPublico('slides.com')).toBe(true)
    expect(esHostPublico('docs.google.com')).toBe(true)
  })
  it('rechaza localhost, direcciones IP y nombres internos', () => {
    for (const h of ['localhost', '127.0.0.1', '10.0.0.5', '192.168.1.1', '169.254.169.254', '[::1]', 'servidor.local', 'db.internal', 'intranet']) {
      expect(esHostPublico(h), h).toBe(false)
    }
  })
})
