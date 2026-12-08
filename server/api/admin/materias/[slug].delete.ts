export default defineEventHandler(async (event) => {
  const slug = slugDeRuta(event)
  const clasesBorradas = await borrarMateria(await useDb(), slug)
  await revalidar(event, { materias: [slug] })
  return { clasesBorradas }
})
