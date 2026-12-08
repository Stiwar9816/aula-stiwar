import { extraerJpegBase64 } from '#shared/utils/miniatura'

export default defineEventHandler(async (event) => {
  const { materia, numero } = paramsClase(event)
  const jpeg = extraerJpegBase64(((await readBody(event)) as { imagen?: unknown } | null)?.imagen)
  if (!jpeg) throw createError({ statusCode: 400, statusMessage: 'Imagen no válida', message: 'La miniatura debe ser un JPEG de menos de 300 KB.' })
  if (!(await guardarMiniaturaClase(await useDb(), materia, numero, jpeg))) {
    throw createError({ statusCode: 404, statusMessage: 'Clase no encontrada' })
  }
  await revalidar(event, { materias: [materia] })
  setResponseStatus(event, 204)
  return null
})
