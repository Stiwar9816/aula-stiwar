import { esUrlHttps } from '#shared/utils/ponencia'

// Para el botón «Traer datos del enlace» del panel.
export default defineEventHandler(async (event) => {
  const { url } = getQuery(event)
  if (typeof url !== 'string' || !esUrlHttps(url)) {
    throw createError({ statusCode: 400, statusMessage: 'Enlace no válido', message: 'Pega un enlace que empiece con https://' })
  }
  const datos = await traerDatosEnlace(url)
  if (!datos || Object.keys(datos).length === 0) {
    throw createError({ statusCode: 422, statusMessage: 'Sin datos', message: 'No pude leer datos de ese enlace. Puedes llenarlos a mano.' })
  }
  return datos
})
