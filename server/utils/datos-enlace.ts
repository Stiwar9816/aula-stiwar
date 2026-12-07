import { esUrlHttps } from '../../shared/utils/ponencia'

export interface DatosEnlace { titulo?: string, resumen?: string, portada?: string }

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: ' ' }

function decodificar(texto: string): string {
  return texto
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTIDADES[n.toLowerCase()] ?? m)
}

/** Contenido de la etiqueta <meta> cuyo property o name es `clave`, en cualquier orden de atributos. */
function meta(html: string, clave: string): string | undefined {
  for (const [etiqueta] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const atributos = new Map<string, string>()
    for (const m of etiqueta.matchAll(/([a-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      atributos.set(m[1]!.toLowerCase(), m[2] ?? m[3] ?? '')
    }
    const nombre = (atributos.get('property') ?? atributos.get('name') ?? '').toLowerCase()
    if (nombre === clave && atributos.has('content')) return decodificar(atributos.get('content')!).trim() || undefined
  }
  return undefined
}

/** Saca de una página el título, la descripción y la imagen de portada (solo https). */
export function extraerDatosEnlace(html: string, base: string): DatosEnlace {
  const tituloEtiqueta = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]
  const titulo = (meta(html, 'og:title') ?? (tituloEtiqueta ? decodificar(tituloEtiqueta).trim() : undefined))?.slice(0, 120)
  const resumen = (meta(html, 'og:description') ?? meta(html, 'description'))?.slice(0, 280)

  let portada: string | undefined
  const imagen = meta(html, 'og:image')
  if (imagen) {
    try {
      const url = new URL(imagen, base).toString()
      if (esUrlHttps(url)) portada = url
    } catch { /* imagen no válida: se ignora */ }
  }
  return { ...(titulo ? { titulo } : {}), ...(resumen ? { resumen } : {}), ...(portada ? { portada } : {}) }
}

/** Solo nombres de sitios públicos: nada de localhost, direcciones IP ni nombres internos. */
export function esHostPublico(host: string): boolean {
  const h = host.toLowerCase()
  if (h.startsWith('[') || /^\d+(\.\d+){3}$/.test(h)) return false
  if (!h.includes('.')) return false
  return !/\.(local|localhost|internal|lan|home|corp)$/.test(h)
}

const MAX_BYTES = 1_000_000

/** Descarga la página (https, máximo 4 s y 1 MB) y extrae sus datos. Devuelve null si algo falla. */
export async function traerDatosEnlace(enlace: string): Promise<DatosEnlace | null> {
  let url: URL
  try {
    url = new URL(enlace)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' || !esHostPublico(url.hostname)) return null
  try {
    const r = await fetch(url, {
      signal: AbortSignal.timeout(4000),
      redirect: 'follow',
      headers: { 'user-agent': 'AulaStiwar/1.0 (+vista previa de enlace)', 'accept': 'text/html' }
    })
    // Si una redirección llevó a un sitio interno, no se lee nada.
    if (!esHostPublico(new URL(r.url || enlace).hostname)) return null
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('text/html')) return null
    // Solo se lee el principio: las etiquetas meta viven en <head>.
    const lector = r.body?.getReader()
    if (!lector) return null
    const trozos: Uint8Array[] = []
    let total = 0
    while (total < MAX_BYTES) {
      const { done, value } = await lector.read()
      if (done) break
      trozos.push(value)
      total += value.length
    }
    await lector.cancel().catch(() => {})
    const html = new TextDecoder('utf-8').decode(Buffer.concat(trozos))
    return extraerDatosEnlace(html, r.url || enlace)
  } catch {
    return null
  }
}
