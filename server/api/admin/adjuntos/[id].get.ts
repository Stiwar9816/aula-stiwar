export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  const adjunto = esUuid(id) ? await obtenerAdjunto(await useDb(), id) : null
  if (!adjunto) throw createError({ statusCode: 404, statusMessage: 'Archivo no encontrado' })
  return entregarAdjunto(event, adjunto)
})
