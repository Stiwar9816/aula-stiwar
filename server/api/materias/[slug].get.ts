export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  if (!esSlugValido(slug)) throw createError({ statusCode: 404, statusMessage: 'Materia no encontrada' })

  const db = await useDb()
  const materia = await obtenerMateria(db, slug)
  if (!materia) throw createError({ statusCode: 404, statusMessage: 'Materia no encontrada' })

  const [clases, materiales] = await Promise.all([
    listarPresentaciones(db, { materia: slug, soloPublicadas: true }),
    listarMateriales(db, slug)
  ])
  return { materia, clases, materiales }
})
