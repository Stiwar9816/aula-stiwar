export default defineEventHandler(async (event) => {
  const { materia, numero } = paramsClase(event)
  if (!(await borrarPresentacion(await useDb(), materia, numero))) {
    throw createError({ statusCode: 404, statusMessage: 'Clase no encontrada' })
  }
  setResponseStatus(event, 204)
  return null
})
