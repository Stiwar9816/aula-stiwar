import type { H3Event } from 'h3'

/** Entrega un JPEG guardado en base64, con caché larga en la CDN y ETag para las visitas repetidas. */
export function entregarMiniatura(event: H3Event, m: { jpegBase64: string, actualizado: Date }) {
  const etag = `W/"${m.actualizado.getTime()}-${m.jpegBase64.length}"`
  setHeaders(event, {
    'Content-Type': 'image/jpeg',
    'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
    'X-Content-Type-Options': 'nosniff',
    'ETag': etag
  })
  if (getHeader(event, 'if-none-match') === etag) {
    setResponseStatus(event, 304)
    return ''
  }
  return Buffer.from(m.jpegBase64, 'base64')
}

/** «3.jpg» → 3; «mi-charla.jpg» → «mi-charla». Sin la extensión .jpg devuelve null. */
export function nombreSinJpg(archivo: string): string | null {
  return archivo.endsWith('.jpg') ? archivo.slice(0, -4) : null
}
