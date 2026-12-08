import { MAX_ADJUNTOS_POR_CLASE, formaDeEntrega, limpiarNombreArchivo, validarAdjunto } from '#shared/utils/archivos'

// Un archivo por petición: Vercel no deja pasar cuerpos de más de ~4,5 MB.
export default defineEventHandler(async (event) => {
  const { materia, numero } = paramsClase(event)
  const db = await useDb()
  if (!(await obtenerPresentacion(db, materia, numero))) throw createError({ statusCode: 404, statusMessage: 'Clase no encontrada' })

  const partes = (await readMultipartFormData(event))?.filter(p => p.name === 'archivo' && p.filename) ?? []
  const parte = partes[0]
  if (!parte?.filename) throw createError({ statusCode: 400, statusMessage: 'Falta el archivo', message: 'Elige el archivo que quieres adjuntar.' })

  const nombre = limpiarNombreArchivo(parte.filename)
  const r = validarAdjunto(nombre, parte.data.length)
  if (!r.ok) throw createError({ statusCode: 400, statusMessage: 'Archivo no válido', message: r.motivo })

  if (await contarAdjuntos(db, materia, numero) >= MAX_ADJUNTOS_POR_CLASE) {
    throw createError({ statusCode: 400, statusMessage: 'Demasiados archivos', message: `Cada clase admite hasta ${MAX_ADJUNTOS_POR_CLASE} archivos. Borra alguno antes de subir otro.` })
  }

  const adjunto = await crearAdjunto(db, {
    materia,
    numero,
    nombre,
    tipo: formaDeEntrega(nombre).tipo,
    tamano: parte.data.length,
    contenido: parte.data.toString('base64')
  })
  await revalidar(event, { materias: [materia] })
  setResponseStatus(event, 201)
  return adjunto
})
