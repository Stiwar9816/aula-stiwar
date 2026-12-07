import { buscar } from '#shared/utils/busqueda'

// Búsqueda pública: solo clases, materias, ponencias y materiales publicados.
export default defineEventHandler(async (event) => {
  const q = String(getQuery(event).q ?? '').slice(0, 80).trim()
  if (q.length < 2) return { q, resultados: [] }
  setHeader(event, 'Cache-Control', 'public, max-age=30, s-maxage=60')
  return { q, resultados: buscar(await indiceEnCache(await useDb()), q) }
})
