export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  const db = await useDb()
  // Se lee antes de borrar para saber de qué materia era y refrescar su página.
  const adjunto = esUuid(id) ? await obtenerAdjunto(db, id) : null
  if (!adjunto || !(await borrarAdjunto(db, id))) throw createError({ statusCode: 404, statusMessage: 'Archivo no encontrado' })
  await revalidar(event, { materias: [adjunto.materia] })
  setResponseStatus(event, 204)
  return null
})
