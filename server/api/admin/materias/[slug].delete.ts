export default defineEventHandler(async (event) => {
  const clasesBorradas = await borrarMateria(await useDb(), slugDeRuta(event))
  return { clasesBorradas }
})
