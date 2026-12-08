import type { H3Event } from 'h3'

/**
 * Las páginas públicas (portada, materias, ponencias) se guardan en la caché de Vercel (isr).
 * Sin este aviso, un cambio hecho desde el panel tarda en verse hasta que vence esa caché.
 * Vercel regenera una página cuando le llega una petición con la cabecera x-prerender-revalidate
 * y el token que se declaró al construir (ISR_BYPASS_TOKEN, ver nuxt.config.ts).
 */

export interface CambioDeContenido {
  /** Identificadores de las materias cuya página cambió. */
  materias?: string[]
  /** Si cambió algo que se ve en /ponencias. */
  ponencias?: boolean
}

/** La portada lista materias, clases y ponencias, así que se refresca siempre. */
export function rutasAfectadas({ materias = [], ponencias = false }: CambioDeContenido): string[] {
  const paginas = ['/', ...materias.map(slug => `/materias/${encodeURIComponent(slug)}`)]
  if (ponencias) paginas.push('/ponencias')
  // El payload es lo que baja el navegador al pasar de una página a otra sin recargar.
  return [...new Set(paginas)].flatMap(p => [p, `${p === '/' ? '' : p}/_payload.json`])
}

/** Pide cada ruta con el token. Devuelve cuántas no se pudieron refrescar; nunca lanza error. */
export async function revalidarRutas(
  origen: string,
  rutas: string[],
  token: string,
  pedir: typeof fetch = fetch
): Promise<number> {
  if (!token) return 0
  const resultados = await Promise.allSettled(rutas.map(async (ruta) => {
    const r = await pedir(new URL(ruta, origen), {
      headers: { 'x-prerender-revalidate': token },
      signal: AbortSignal.timeout(8000)
    })
    if (!r.ok) throw new Error(`${ruta}: ${r.status}`)
  }))
  return resultados.filter(r => r.status === 'rejected').length
}

/**
 * Se llama después de guardar o borrar contenido. Si falla no rompe el guardado:
 * la caché vence sola a los pocos minutos (ver isr en nuxt.config.ts).
 */
export async function revalidar(event: H3Event, cambio: CambioDeContenido): Promise<void> {
  const token = process.env.ISR_BYPASS_TOKEN ?? ''
  if (!token) return
  const fallaron = await revalidarRutas(getRequestURL(event).origin, rutasAfectadas(cambio), token)
  if (fallaron) console.warn(`[revalidar] ${fallaron} página(s) no se pudieron refrescar; se actualizarán al vencer la caché.`)
}
