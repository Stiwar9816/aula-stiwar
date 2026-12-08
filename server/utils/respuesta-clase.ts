/**
 * Cabeceras con que se entrega una presentación publicada.
 * - sandbox: el HTML subido corre aislado y no toca la sesión del sitio.
 * - s-maxage: la CDN de Vercel la guarda un minuto: la base casi no se despierta y un cambio se ve pronto.
 */
export function cabecerasClase(actualizado: Date, variante = ''): Record<string, string> {
  return {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': 'sandbox allow-scripts',
    'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=60',
    'X-Content-Type-Options': 'nosniff',
    'ETag': `W/"${actualizado.getTime()}${variante}"`,
    'Last-Modified': actualizado.toUTCString()
  }
}
