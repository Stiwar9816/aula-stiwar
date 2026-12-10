import { createHash } from 'node:crypto'

/** Huella corta de un texto, para el ETag de una página que se arma al vuelo. */
export const huella = (texto: string) => createHash('sha1').update(texto).digest('hex').slice(0, 12)

export interface DatosCompartir {
  titulo: string
  descripcion: string
  /** Dirección absoluta de la imagen. */
  imagen: string
  /** Medidas de la imagen; las redes la muestran mejor si las conocen. */
  ancho: number
  alto: number
  /** Dirección absoluta de la página. */
  url: string
  sitio: string
}

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * Agrega al <head> de una presentación las etiquetas con que WhatsApp, LinkedIn o Slack arman la tarjeta del enlace.
 * No pisa lo que el archivo ya traiga. Si no tiene <head> ni <html>, lo deja como está.
 */
export function inyectarMeta(html: string, d: DatosCompartir): string {
  const abre = /<head(?:\s[^>]*)?>/i.exec(html) ?? /<html(?:\s[^>]*)?>/i.exec(html)
  if (!abre) return html

  const tiene = (patron: RegExp) => patron.test(html)
  const etiquetas: string[] = []
  const og = (propiedad: string, valor: string) => {
    if (!tiene(new RegExp(`property=["']${propiedad}["']`, 'i'))) etiquetas.push(`<meta property="${propiedad}" content="${esc(valor)}">`)
  }
  if (!tiene(/<title[\s>]/i)) etiquetas.push(`<title>${esc(d.titulo)}</title>`)
  // Sin esta etiqueta el celular dibuja la página con ancho de escritorio y la encoge: se ve diminuta o cortada.
  if (!tiene(/name=["']viewport["']/i)) etiquetas.push('<meta name="viewport" content="width=device-width, initial-scale=1">')
  if (d.descripcion && !tiene(/name=["']description["']/i)) etiquetas.push(`<meta name="description" content="${esc(d.descripcion)}">`)
  og('og:type', 'article')
  og('og:title', d.titulo)
  if (d.descripcion) og('og:description', d.descripcion)
  og('og:url', d.url)
  og('og:site_name', d.sitio)
  og('og:image', d.imagen)
  og('og:image:width', String(d.ancho))
  og('og:image:height', String(d.alto))
  og('og:locale', 'es_ES')
  if (!tiene(/name=["']twitter:card["']/i)) etiquetas.push('<meta name="twitter:card" content="summary_large_image">')
  if (!tiene(/rel=["']canonical["']/i)) etiquetas.push(`<link rel="canonical" href="${esc(d.url)}">`)

  const punto = abre.index + abre[0].length
  return html.slice(0, punto) + etiquetas.join('') + html.slice(punto)
}
