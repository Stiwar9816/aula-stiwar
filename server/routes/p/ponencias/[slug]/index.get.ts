// Entrega el HTML de una ponencia publicada, con las etiquetas para compartir el enlace.
// Sin HTML propio, borrador o inexistente: 404.
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  if (!esSlugValido(slug)) throw createError({ statusCode: 404, statusMessage: 'Presentación no encontrada' })

  const ponencia = await obtenerHtmlPonenciaPublicada(await useDb(), slug)
  if (!ponencia) throw createError({ statusCode: 404, statusMessage: 'Presentación no encontrada' })

  const origen = getRequestURL(event, { xForwardedHost: true, xForwardedProto: true }).origin
  const html = inyectarMeta(ponencia.html, {
    titulo: `${ponencia.titulo} · ${SITIO.nombre}`,
    descripcion: ponencia.resumen,
    imagen: ponencia.tieneMiniatura ? `${origen}/m/ponencias/${slug}.jpg` : `${origen}/og-default.jpg`,
    ancho: ponencia.tieneMiniatura ? 960 : 1200,
    alto: ponencia.tieneMiniatura ? 540 : 630,
    url: `${origen}/p/ponencias/${slug}/`,
    sitio: SITIO.nombre
  })

  const cabeceras = cabecerasClase(ponencia.actualizado, `-${huella(html)}`)
  setHeaders(event, cabeceras)
  if (getHeader(event, 'if-none-match') === cabeceras.ETag) {
    setResponseStatus(event, 304)
    return ''
  }
  return html
})
