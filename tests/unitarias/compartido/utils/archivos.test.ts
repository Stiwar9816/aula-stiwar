import { describe, expect, it } from 'vitest'
import { advertenciasHtml, diagnosticarArchivoHtml, formaDeEntrega, formatoPeso, limpiarNombreArchivo, validarAdjunto } from '../../../../shared/utils/archivos'

const bytes = (t: string) => new TextEncoder().encode(t)
const OK = '<!DOCTYPE html><html><body>hola</body></html>'

describe('limpiarNombreArchivo', () => {
  it('quita rutas y caracteres problemáticos', () => {
    expect(limpiarNombreArchivo('C:\\Users\\yo\\Taller 1?.pdf')).toBe('Taller 1.pdf')
    expect(limpiarNombreArchivo('../../etc/passwd')).toBe('passwd')
    expect(limpiarNombreArchivo('   ')).toBe('archivo')
    expect(limpiarNombreArchivo('.oculto')).toBe('oculto')
  })
  it('recorta a 120 caracteres conservando la extensión', () => {
    const r = limpiarNombreArchivo(`${'a'.repeat(300)}.pdf`)
    expect(r).toHaveLength(120)
    expect(r.endsWith('.pdf')).toBe(true)
  })
})

describe('validarAdjunto', () => {
  it('acepta un archivo normal', () => expect(validarAdjunto('guia.pdf', 1000)).toEqual({ ok: true }))
  it.each([
    ['vacio.pdf', 0, 'vacío'],
    ['enorme.zip', 5_000_000, '5,0 MB'],
    ['setup.exe', 100, 'ejecutables']
  ])('rechaza %s con el motivo exacto', (nombre, tam, texto) => {
    const r = validarAdjunto(nombre, tam)
    expect(r.ok).toBe(false)
    expect(r.ok === false && r.motivo).toContain(texto)
  })
})

describe('formaDeEntrega', () => {
  it('el tipo sale de la extensión y solo algunos se abren en el navegador', () => {
    expect(formaDeEntrega('a.pdf')).toEqual({ tipo: 'application/pdf', enLinea: true })
    expect(formaDeEntrega('a.html')).toEqual({ tipo: 'application/octet-stream', enLinea: false })
    expect(formaDeEntrega('a.svg').enLinea).toBe(false)
    expect(formaDeEntrega('comandos.sh').tipo).toContain('text/plain')
  })
})

describe('diagnosticarArchivoHtml', () => {
  const motivo = (nombre: string, datos: Uint8Array) => {
    const r = diagnosticarArchivoHtml(nombre, datos)
    return r.ok ? '' : r.motivo
  }
  it('acepta una página completa y devuelve su texto', () => {
    const r = diagnosticarArchivoHtml('clase.html', bytes(OK))
    expect(r.ok).toBe(true)
    expect(r.texto).toBe(OK)
  })
  it('dice qué formato es cuando la extensión no es .html', () => {
    expect(motivo('clase.pdf', bytes('x'))).toContain('es un PDF')
    expect(motivo('clase.pptx', bytes('x'))).toContain('PowerPoint')
    expect(motivo('clase.xyz', bytes('x'))).toContain('no termina en .html')
  })
  it('detecta un binario disfrazado de .html', () => {
    expect(motivo('clase.html', new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2D]))).toContain('por dentro es un PDF')
    expect(motivo('clase.html', new Uint8Array([0x50, 0x4B, 0x03, 0x04, 0]))).toContain('comprimido')
  })
  it('detecta vacío y exceso de peso con el número real', () => {
    expect(motivo('clase.html', new Uint8Array())).toContain('0 bytes')
    expect(motivo('clase.html', new Uint8Array(4_500_000).fill(97))).toContain('4,5 MB')
  })
  it('detecta UTF-16 y codificaciones que no son UTF-8', () => {
    expect(motivo('c.html', new Uint8Array([0xFF, 0xFE, 0x3C, 0x00]))).toContain('UTF-16')
    expect(motivo('c.html', new Uint8Array([0x3C, 0x68, 0x74, 0x6D, 0x6C, 0x3E, 0xE9]))).toContain('UTF-8')
  })
  it('pide una página completa si falta <html>', () => {
    expect(motivo('c.html', bytes('<p>solo un trozo</p>'))).toContain('envuélvelo')
  })
})

describe('advertenciasHtml', () => {
  it('avisa de archivos locales que no viajan', () => {
    const a = advertenciasHtml('<img src="img/foto.png"><link href="estilo.css"><img src="https://x.test/a.png"><img src="data:image/png;base64,AA">')
    expect(a).toHaveLength(1)
    expect(a[0]).toContain('img/foto.png')
    expect(a[0]).toContain('estilo.css')
    expect(a[0]).not.toContain('x.test')
  })
  it('no avisa si todo es https, data o ancla', () => {
    expect(advertenciasHtml('<img src="https://x/a.png"><a href="#top">')).toEqual([])
  })
})

describe('formatoPeso', () => {
  it('usa coma decimal', () => expect(formatoPeso(1_250_000)).toBe('1,3 MB'))
  it('muestra KB para lo pequeño', () => expect(formatoPeso(10)).toBe('1 KB'))
})
