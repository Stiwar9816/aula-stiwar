export default defineEventHandler(async (event) => {
  if (!(await borrarPonencia(await useDb(), slugPonenciaDeRuta(event)))) {
    throw createError({ statusCode: 404, statusMessage: 'Ponencia no encontrada' })
  }
  setResponseStatus(event, 204)
  return null
})
