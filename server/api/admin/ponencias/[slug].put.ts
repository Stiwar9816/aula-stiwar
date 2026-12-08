import { esquemaPonencia } from '#shared/schemas/contenido'

// Se completa con lo guardado y se valida todo junto, así un cambio suelto (p. ej. solo el estado) no borra nada.
export default defineEventHandler(async (event) => {
  const slug = slugPonenciaDeRuta(event)
  const db = await useDb()
  const actual = await obtenerPonenciaConHtml(db, slug)
  if (!actual) throw createError({ statusCode: 404, statusMessage: 'Ponencia no encontrada' })

  const { campos, html } = await leerCuerpoClase(event)
  const quitarHtml = String(campos.quitarHtml) === 'true'
  const guardado = {
    titulo: actual.titulo, resumen: actual.resumen, evento: actual.evento, lugar: actual.lugar,
    anio: actual.anio, fecha: actual.fecha, enlace: actual.enlace, portada: actual.portada, estado: actual.estado
  }
  const datos = validar(esquemaPonencia, { ...guardado, ...campos })

  const quedaHtml = html ? true : quitarHtml ? false : actual.tieneHtml
  if (!datos.enlace && !quedaHtml) throw createError({ statusCode: 400, statusMessage: 'Falta la presentación', message: 'La ponencia necesita el enlace o el archivo HTML.' })

  // Si cambió el enlace y la portada quedó igual, la anterior ya no corresponde: se busca la nueva.
  let portada = datos.portada
  if (datos.enlace && (!portada || (datos.enlace !== actual.enlace && portada === actual.portada))) {
    portada = (await traerDatosEnlace(datos.enlace))?.portada
  }
  const ponencia = await actualizarPonencia(db, slug, { ...datos, portada, ...(html ? { html } : {}), quitarHtml })
  if (!ponencia) throw createError({ statusCode: 404, statusMessage: 'Ponencia no encontrada' })
  await revalidar(event, { ponencias: true })
  return ponencia
})
