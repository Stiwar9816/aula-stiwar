export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  if (!esUuid(id) || !(await borrarAdjunto(await useDb(), id))) throw createError({ statusCode: 404, statusMessage: 'Archivo no encontrado' })
  setResponseStatus(event, 204)
  return null
})
