import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const { slugs } = validar(z.object({ slugs: z.array(z.string()) }), await readBody(event))
  const db = await useDb()
  const existentes = (await listarMaterias(db)).map(m => m.slug)
  const igual = slugs.length === existentes.length
    && new Set(slugs).size === slugs.length
    && existentes.every(s => slugs.includes(s))
  if (!igual) {
    throw createError({ statusCode: 400, statusMessage: 'Orden no válido', message: 'La lista debe tener todas las materias, una sola vez cada una.' })
  }
  await reordenarMaterias(db, slugs)
  await revalidar(event, {})
  setResponseStatus(event, 204)
  return null
})
