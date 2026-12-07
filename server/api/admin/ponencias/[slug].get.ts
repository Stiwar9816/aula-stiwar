export default defineEventHandler(async (event) => {
  const ponencia = await obtenerPonenciaConHtml(await useDb(), slugPonenciaDeRuta(event))
  if (!ponencia) throw createError({ statusCode: 404, statusMessage: 'Ponencia no encontrada' })
  return ponencia
})
