// Descarga pública de un adjunto. La dirección lleva el nombre solo para que se vea bien al guardarlo; manda el id.
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  const adjunto = esUuid(id) ? await obtenerAdjunto(await useDb(), id, { soloPublicado: true }) : null
  if (!adjunto) throw createError({ statusCode: 404, statusMessage: 'Archivo no encontrado' })
  return entregarAdjunto(event, adjunto)
})
