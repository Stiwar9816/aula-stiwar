import { extraerJpegBase64 } from '#shared/utils/miniatura'

export default defineEventHandler(async (event) => {
  const slug = slugPonenciaDeRuta(event)
  const jpeg = extraerJpegBase64(((await readBody(event)) as { imagen?: unknown } | null)?.imagen)
  if (!jpeg) throw createError({ statusCode: 400, statusMessage: 'Imagen no válida', message: 'La miniatura debe ser un JPEG de menos de 300 KB.' })
  if (!(await guardarMiniaturaPonencia(await useDb(), slug, jpeg))) {
    throw createError({ statusCode: 404, statusMessage: 'Ponencia no encontrada' })
  }
  await revalidar(event, { ponencias: true })
  setResponseStatus(event, 204)
  return null
})
