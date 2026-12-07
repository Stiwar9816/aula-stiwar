import type { Ponencia } from '../types/contenido'

/** Nombres que ya son rutas del sitio: ninguna materia puede llamarse así. */
const RESERVADOS = ['ponencias', 'admin', 'api', 'p', 'materias', 'diseno']

export const esSlugReservado = (slug: string): boolean => RESERVADOS.includes(slug)

export function esUrlHttps(texto: string): boolean {
  try {
    return new URL(texto).protocol === 'https:'
  } catch {
    return false
  }
}

export const anioDeFecha = (fecha: string): number => Number(fecha.slice(0, 4))

/** «Evento · Lugar · 2026», con solo lo que exista. */
export function detallePonencia(p: Pick<Ponencia, 'evento' | 'lugar' | 'anio'>): string {
  return [p.evento, p.lugar, p.anio].filter(Boolean).join(' · ')
}

/** Adónde lleva la ponencia: su HTML propio o, si no tiene, el enlace externo. */
export function rutaPonencia(p: Pick<Ponencia, 'slug' | 'tieneHtml' | 'enlace'>): { href: string, externa: boolean } | null {
  if (p.tieneHtml) return { href: `/p/ponencias/${p.slug}/`, externa: false }
  if (p.enlace) return { href: p.enlace, externa: true }
  return null
}
