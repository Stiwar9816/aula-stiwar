// Entrega la presentación publicada tal cual se subió, con las etiquetas para compartir el enlace.
// Un borrador o una clase que no existe dan 404.
export default defineEventHandler(async (event) => {
  const materia = getRouterParam(event, 'materia') ?? ''
  const texto = getRouterParam(event, 'numero') ?? ''
  const numero = Number(texto)
  if (!esSlugValido(materia) || !/^\d{1,3}$/.test(texto) || numero < 1) {
    throw createError({ statusCode: 404, statusMessage: 'Presentación no encontrada' })
  }

  const clase = await obtenerHtmlPublicado(await useDb(), materia, numero)
  if (!clase) throw createError({ statusCode: 404, statusMessage: 'Presentación no encontrada' })

  const origen = getRequestURL(event, { xForwardedHost: true, xForwardedProto: true }).origin
  const imagen = clase.tieneMiniatura ? `${origen}/m/${materia}/${numero}.jpg` : `${origen}/og-default.jpg`
  const html = inyectarMeta(clase.html, {
    titulo: `${clase.titulo} · ${SITIO.nombre}`,
    descripcion: clase.resumen,
    imagen,
    ancho: clase.tieneMiniatura ? 960 : 1200,
    alto: clase.tieneMiniatura ? 540 : 630,
    url: `${origen}/p/${materia}/${numero}/`,
    sitio: SITIO.nombre
  })

  const cabeceras = cabecerasClase(clase.actualizado, `-${huella(html)}`)
  setHeaders(event, cabeceras)
  if (getHeader(event, 'if-none-match') === cabeceras.ETag) {
    setResponseStatus(event, 304)
    return ''
  }
  return html
})
