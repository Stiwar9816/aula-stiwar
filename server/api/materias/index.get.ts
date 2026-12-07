// Lista pública: solo materias y clases publicadas, sin el HTML de las presentaciones.
export default defineEventHandler(async () => {
  const db = await useDb()
  const [todas, clases] = await Promise.all([
    listarMaterias(db),
    listarPresentaciones(db, { soloPublicadas: true })
  ])
  return {
    materias: todas.map(({ borradores: _borradores, ...materia }) => materia),
    clases
  }
})
