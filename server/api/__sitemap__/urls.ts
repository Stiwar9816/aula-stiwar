// Direcciones dinámicas para el mapa del sitio: materias, clases y ponencias con HTML propio publicadas.
export default defineEventHandler(async () => {
  const db = await useDb()
  const [materias, { clases, ponencias }] = await Promise.all([listarMaterias(db), listarParaSitemap(db)])
  return [
    ...materias.filter(m => m.publicadas > 0).map(m => ({ loc: `/materias/${m.slug}`, changefreq: 'weekly', priority: 0.8 })),
    ...clases.map(c => ({ loc: `/p/${c.materia}/${c.numero}/`, lastmod: c.actualizado.toISOString(), changefreq: 'monthly', priority: 0.6 })),
    ...ponencias.map(p => ({ loc: `/p/ponencias/${p.slug}/`, lastmod: p.actualizado.toISOString(), changefreq: 'monthly', priority: 0.5 }))
  ]
})
