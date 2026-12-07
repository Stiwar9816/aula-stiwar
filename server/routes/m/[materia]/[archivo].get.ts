// /m/<materia>/<número>.jpg: la miniatura de una clase publicada.
export default defineEventHandler(async (event) => {
  const materia = getRouterParam(event, 'materia') ?? ''
  const texto = nombreSinJpg(getRouterParam(event, 'archivo') ?? '') ?? ''
  if (!esSlugValido(materia) || !/^\d{1,3}$/.test(texto) || Number(texto) < 1) {
    throw createError({ statusCode: 404, statusMessage: 'Miniatura no encontrada' })
  }
  const m = await obtenerMiniaturaClase(await useDb(), materia, Number(texto))
  if (!m) throw createError({ statusCode: 404, statusMessage: 'Miniatura no encontrada' })
  return entregarMiniatura(event, m)
})
