import { esquemaPresentacionEditable } from '#shared/schemas/contenido'

const esquemaCambios = esquemaPresentacionEditable.partial()

export default defineEventHandler(async (event) => {
  const { materia, numero } = paramsClase(event)
  const { campos, html } = await leerCuerpoClase(event)
  const cambios = validar(esquemaCambios, campos)
  const clase = await actualizarPresentacion(await useDb(), materia, numero, { ...cambios, ...(html ? { html } : {}) })
  if (!clase) throw createError({ statusCode: 404, statusMessage: 'Clase no encontrada' })
  await revalidar(event, { materias: [materia] })
  return clase
})
