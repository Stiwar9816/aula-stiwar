// /m/ponencias/<identificador>.jpg: la miniatura de una ponencia publicada con HTML propio.
export default defineEventHandler(async (event) => {
  const slug = nombreSinJpg(getRouterParam(event, 'archivo') ?? '') ?? ''
  if (!esSlugValido(slug)) throw createError({ statusCode: 404, statusMessage: 'Miniatura no encontrada' })
  const m = await obtenerMiniaturaPonencia(await useDb(), slug)
  if (!m) throw createError({ statusCode: 404, statusMessage: 'Miniatura no encontrada' })
  return entregarMiniatura(event, m)
})
