// Solo en desarrollo y solo contra la base local: si está vacía, carga las materias, clases y ponencias de muestra.
export default defineNitroPlugin(async () => {
  if (!import.meta.dev || process.env.DATABASE_URL) return
  const db = await useDb()

  if ((await listarMaterias(db)).length === 0) {
    for (const materia of MATERIAS_SEMILLA) await crearMateria(db, materia)
    for (const clase of PRESENTACIONES_MUESTRA) {
      const { numero: _numero, ...datos } = clase
      await crearPresentacion(db, {
        ...datos,
        html: `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${clase.titulo}</title></head><body style="font-family:system-ui;padding:2rem"><h1>${clase.titulo}</h1><p>${clase.resumen}</p><script>document.body.insertAdjacentHTML('beforeend','<p>El script corre dentro del sandbox.</p>')</script></body></html>`
      })
    }
  }

  if ((await listarPonencias(db, {})).length === 0) {
    for (const ponencia of PONENCIAS_MUESTRA) await crearPonencia(db, ponencia)
  }
})
