export default defineEventHandler(async (event) => {
  const { materia, numero } = paramsClase(event)
  const clase = await obtenerClaseConHtml(await useDb(), materia, numero)
  if (!clase) throw createError({ statusCode: 404, statusMessage: 'Clase no encontrada' })
  return clase
})
