// Descarga la copia de seguridad completa en un ZIP.
export default defineEventHandler(async (event) => {
  const fecha = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })
  setHeaders(event, {
    'Content-Type': 'application/zip',
    'Content-Disposition': `attachment; filename="aula-stiwar-copia-${fecha}.zip"`,
    'Cache-Control': 'no-store'
  })
  return crearCopia(await useDb())
})
