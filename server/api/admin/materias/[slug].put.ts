import { esquemaMateria } from '#shared/schemas/contenido'

const esquemaCambios = esquemaMateria.omit({ slug: true }).partial()

export default defineEventHandler(async (event) => {
  const slug = slugDeRuta(event)
  const cambios = validar(esquemaCambios, (await readBody(event)) ?? {})
  const materia = await actualizarMateria(await useDb(), slug, cambios)
  if (!materia) throw createError({ statusCode: 404, statusMessage: 'Materia no encontrada' })
  await revalidar(event, { materias: [slug] })
  return materia
})
