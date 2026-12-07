import type { Presentacion } from '../types/contenido'

export interface ClaseGuardada {
  materia: string
  numero: number
}

export const LIMITE_RECIENTES = 4

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Las últimas clases publicadas: fecha más nueva primero; si empatan, número mayor y luego materia. */
export function recientes(clases: Presentacion[], limite: number = LIMITE_RECIENTES): Presentacion[] {
  return clases
    .filter(c => c.estado === 'publicada')
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.numero - a.numero || a.materia.localeCompare(b.materia))
    .slice(0, limite)
}

/** Lee lo que se guardó en el navegador. Cualquier cosa que no sea exactamente una clase válida da null. */
export function leerClaseGuardada(texto: string | null): ClaseGuardada | null {
  if (!texto) return null
  let dato: unknown
  try {
    dato = JSON.parse(texto)
  } catch {
    return null
  }
  if (typeof dato !== 'object' || dato === null || Array.isArray(dato)) return null
  const { materia, numero } = dato as Record<string, unknown>
  if (typeof materia !== 'string' || materia.length > 60 || !SLUG.test(materia)) return null
  if (typeof numero !== 'number' || !Number.isInteger(numero) || numero < 1 || numero > 999) return null
  return { materia, numero }
}

/** La clase guardada, solo si sigue publicada. */
export function resolverUltima(guardada: ClaseGuardada | null, clases: Presentacion[]): Presentacion | null {
  if (!guardada) return null
  return clases.find(c => c.estado === 'publicada' && c.materia === guardada.materia && c.numero === guardada.numero) ?? null
}
