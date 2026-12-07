import type { EntradaBusqueda } from '../../shared/utils/busqueda'
import { detallePonencia, rutaPonencia } from '../../shared/utils/ponencia'
import type { Db } from './repositorio'
import { listarMaterias, listarPonencias, listarPresentaciones, listarTodosMateriales } from './repositorio'

/** Todo lo público que se puede buscar. Son pocas filas: se arma en memoria y se filtra con `buscar`. */
export async function construirIndice(db: Db): Promise<EntradaBusqueda[]> {
  const [materias, clases, pons, materiales] = await Promise.all([
    listarMaterias(db),
    listarPresentaciones(db, { soloPublicadas: true }),
    listarPonencias(db, { soloPublicadas: true }),
    listarTodosMateriales(db)
  ])
  const nombre = (slug: string) => materias.find(m => m.slug === slug)?.nombre ?? slug
  const entradas: EntradaBusqueda[] = []

  for (const c of clases) {
    entradas.push({ tipo: 'clase', titulo: c.titulo, detalle: `${nombre(c.materia)} · Clase ${c.numero}`, texto: c.resumen, href: `/p/${c.materia}/${c.numero}/` })
  }
  for (const m of materias) {
    entradas.push({ tipo: 'materia', titulo: m.nombre, detalle: m.etiqueta ?? 'Materia', texto: m.descripcion, href: `/materias/${m.slug}` })
  }
  for (const p of pons) {
    const ruta = rutaPonencia(p)
    if (!ruta) continue
    entradas.push({ tipo: 'ponencia', titulo: p.titulo, detalle: detallePonencia(p) || 'Ponencia', texto: p.resumen, href: ruta.href, externa: ruta.externa })
  }
  for (const a of materiales) {
    entradas.push({ tipo: 'material', titulo: a.nombre, detalle: `${nombre(a.materia)} · Clase ${a.numero}`, href: `/a/${a.id}/${encodeURIComponent(a.nombre)}` })
  }
  return entradas
}

let guardado: { indice: EntradaBusqueda[], hasta: number } | undefined

/** El índice se reutiliza un minuto: la búsqueda no debe despertar la base en cada tecla. */
export async function indiceEnCache(db: Db, ahora = Date.now()): Promise<EntradaBusqueda[]> {
  if (guardado && guardado.hasta > ahora) return guardado.indice
  const indice = await construirIndice(db)
  guardado = { indice, hasta: ahora + 60_000 }
  return indice
}
