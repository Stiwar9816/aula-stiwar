/** Una miniatura guardada no pasa de este tamaño en base64 (≈ 300 KB de imagen). */
export const LIMITE_MINIATURA_BASE64 = 420_000

/**
 * Del JSON que manda el panel saca el JPEG en base64 (sin el prefijo `data:`), o null si no es un JPEG razonable.
 * Un JPEG empieza siempre con los bytes FF D8 FF, que en base64 son «/9j/».
 */
export function extraerJpegBase64(entrada: unknown): string | null {
  if (typeof entrada !== 'string') return null
  const base64 = entrada.replace(/^data:image\/jpeg;base64,/, '')
  if (!base64.startsWith('/9j/') || base64.length > LIMITE_MINIATURA_BASE64) return null
  return /^[A-Za-z0-9+/]+={0,2}$/.test(base64) ? base64 : null
}
