// Lo que muestra la página de mantenimiento: cuánto hay guardado y qué miniaturas faltan.
export default defineEventHandler(async () => {
  const db = await useDb()
  const [materias, clases, pons, adjuntos] = await Promise.all([
    listarMaterias(db), listarPresentaciones(db, {}), listarPonencias(db, {}), listarAdjuntosDeTodas(db)
  ])
  return {
    totales: {
      materias: materias.length,
      clases: clases.length,
      ponencias: pons.length,
      adjuntos: adjuntos.length,
      adjuntosBytes: adjuntos.reduce((s, a) => s + a.tamano, 0)
    },
    sinMiniatura: {
      clases: clases.filter(c => !c.tieneMiniatura).map(c => ({ materia: c.materia, numero: c.numero, titulo: c.titulo })),
      ponencias: pons.filter(p => p.tieneHtml && !p.tieneMiniatura).map(p => ({ slug: p.slug, titulo: p.titulo }))
    }
  }
})
