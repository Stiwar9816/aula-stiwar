import { esquemaPresentacionEditable } from '#shared/schemas/contenido'

export default defineEventHandler(async (event) => {
  const { campos, html } = await leerCuerpoClase(event)
  const slug = String(campos.materia ?? '')
  if (!esSlugValido(slug)) throw createError({ statusCode: 400, statusMessage: 'Materia no válida', message: 'Elige la materia.' })
  const datos = validar(esquemaPresentacionEditable, campos)
  if (!html) throw createError({ statusCode: 400, statusMessage: 'Falta el archivo', message: 'Sube el archivo HTML de la presentación.' })

  const db = await useDb()
  if (!(await obtenerMateria(db, slug))) throw createError({ statusCode: 404, statusMessage: 'Materia no encontrada' })

  const clase = await crearPresentacion(db, { ...datos, materia: slug, html })
  await revalidar(event, { materias: [slug] })
  setResponseStatus(event, 201)
  return clase
})
