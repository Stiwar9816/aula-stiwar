import { esquemaMateria } from '#shared/schemas/contenido'

export default defineEventHandler(async (event) => {
  const cuerpo = (await readBody(event)) ?? {}
  const slug = typeof cuerpo.slug === 'string' && cuerpo.slug ? cuerpo.slug : slugificar(String(cuerpo.nombre ?? ''))
  const datos = validar(esquemaMateria, { ...cuerpo, slug })

  const db = await useDb()
  if (await obtenerMateria(db, datos.slug)) {
    throw createError({ statusCode: 409, statusMessage: 'Ya existe', message: 'Ya hay una materia con ese identificador.' })
  }
  const materia = await crearMateria(db, { ...datos, orden: 0 })
  await revalidar(event, { materias: [datos.slug] })
  setResponseStatus(event, 201)
  return materia
})
