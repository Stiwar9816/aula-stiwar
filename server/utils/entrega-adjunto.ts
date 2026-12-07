import type { H3Event } from 'h3'
import { formaDeEntrega } from '../../shared/utils/archivos'

export const esUuid = (t: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)

/** Cabeceras de un adjunto: se descarga (o se abre si es PDF, imagen o texto) y nunca ejecuta nada. */
export function cabecerasAdjunto(nombre: string, actualizado: Date, tamano: number): Record<string, string> {
  const { tipo, enLinea } = formaDeEntrega(nombre)
  const fallback = nombre.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_')
  return {
    'Content-Type': tipo,
    'Content-Length': String(tamano),
    'Content-Disposition': `${enLinea ? 'inline' : 'attachment'}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(nombre)}`,
    'Content-Security-Policy': 'sandbox',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400',
    'ETag': `W/"${actualizado.getTime()}-${tamano}"`
  }
}

export function entregarAdjunto(event: H3Event, adjunto: { nombre: string, contenido: string, tamano: number, creadoEn: string }) {
  const cabeceras = cabecerasAdjunto(adjunto.nombre, new Date(adjunto.creadoEn), adjunto.tamano)
  setHeaders(event, cabeceras)
  if (getHeader(event, 'if-none-match') === cabeceras.ETag) {
    setResponseStatus(event, 304)
    return ''
  }
  return Buffer.from(adjunto.contenido, 'base64')
}
