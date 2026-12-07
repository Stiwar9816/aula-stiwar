export default defineEventHandler(async (event) => {
  const { materia, numero } = paramsClase(event)
  const db = await useDb()
  if (!(await obtenerPresentacion(db, materia, numero))) throw createError({ statusCode: 404, statusMessage: 'Clase no encontrada' })
  return listarAdjuntos(db, materia, numero)
})
