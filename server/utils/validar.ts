import type { H3Event } from 'h3'
import type { ZodType } from 'zod'
import { esSlugValido } from '../../shared/utils/validacion'
import { ErrorFormulario, leerFormularioClase } from './formulario-clase'

/** Valida con un esquema de zod; si falla, responde 400 con el primer mensaje en español. */
export function validar<T>(esquema: ZodType<T>, datos: unknown): T {
  const r = esquema.safeParse(datos)
  if (!r.success) {
    throw createError({ statusCode: 400, statusMessage: 'Datos no válidos', message: r.error.issues[0]?.message ?? 'Datos no válidos.' })
  }
  return r.data
}

/** El slug y el número de la ruta, ya comprobados; si no valen, 404. */
export function paramsClase(event: H3Event): { materia: string, numero: number } {
  const materia = getRouterParam(event, 'materia') ?? ''
  const texto = getRouterParam(event, 'numero') ?? ''
  if (!esSlugValido(materia) || !/^\d{1,3}$/.test(texto) || Number(texto) < 1) {
    throw createError({ statusCode: 404, statusMessage: 'Clase no encontrada' })
  }
  return { materia, numero: Number(texto) }
}

export function slugDeRuta(event: H3Event): string {
  const slug = getRouterParam(event, 'slug') ?? ''
  if (!esSlugValido(slug)) throw createError({ statusCode: 404, statusMessage: 'Materia no encontrada' })
  return slug
}

/** Cuerpo de una clase: multipart (con archivo) o JSON (por ejemplo, para cambiar solo el estado). */
export async function leerCuerpoClase(event: H3Event): Promise<{ campos: Record<string, unknown>, html?: string }> {
  const tipo = getHeader(event, 'content-type') ?? ''
  if (!tipo.includes('multipart/form-data')) {
    const cuerpo = await readBody(event)
    return { campos: cuerpo && typeof cuerpo === 'object' ? cuerpo as Record<string, unknown> : {} }
  }
  try {
    return leerFormularioClase((await readMultipartFormData(event)) ?? [])
  } catch (e) {
    if (e instanceof ErrorFormulario) throw createError({ statusCode: 400, statusMessage: 'Archivo no válido', message: e.message })
    throw e
  }
}

/** El identificador de la ponencia en la ruta, ya comprobado; si no vale, 404. */
export function slugPonenciaDeRuta(event: H3Event): string {
  const slug = getRouterParam(event, 'slug') ?? ''
  if (!esSlugValido(slug)) throw createError({ statusCode: 404, statusMessage: 'Ponencia no encontrada' })
  return slug
}
