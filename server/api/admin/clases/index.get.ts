export default defineEventHandler(async (event) => {
  const { materia } = getQuery(event)
  if (materia !== undefined && !(typeof materia === 'string' && esSlugValido(materia))) {
    throw createError({ statusCode: 400, statusMessage: 'Materia no válida' })
  }
  return listarPresentaciones(await useDb(), { materia: materia as string | undefined })
})
