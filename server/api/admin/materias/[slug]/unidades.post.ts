import { z } from 'zod'

const esquema = z.discriminatedUnion('accion', [
  z.object({ accion: z.literal('renombrar'), de: z.string().trim().min(1), a: z.string().trim().min(1, 'Escribe el nombre nuevo.').max(80, 'Máximo 80 caracteres.') }),
  z.object({ accion: z.literal('quitar'), nombre: z.string().trim().min(1) })
])

// Renombrar o quitar una unidad afecta también a las clases que la usan, por eso no basta con guardar la lista de la materia.
export default defineEventHandler(async (event) => {
  const slug = slugDeRuta(event)
  const cuerpo = validar(esquema, (await readBody(event)) ?? {})
  const db = await useDb()
  const materia = await obtenerMateria(db, slug)
  if (!materia) throw createError({ statusCode: 404, statusMessage: 'Materia no encontrada' })

  if (cuerpo.accion === 'renombrar') {
    const repetida = cuerpo.a.toLowerCase() !== cuerpo.de.toLowerCase()
      && materia.unidades?.some(u => u.toLowerCase() === cuerpo.a.toLowerCase())
    if (repetida) throw createError({ statusCode: 409, statusMessage: 'Ya existe', message: 'Ya hay una unidad con ese nombre.' })
    await renombrarUnidad(db, slug, cuerpo.de, cuerpo.a)
  } else {
    await quitarUnidad(db, slug, cuerpo.nombre)
  }
  setResponseStatus(event, 204)
  return null
})
