import { esquemaPonencia } from '#shared/schemas/contenido'

export default defineEventHandler(async (event) => {
  const { campos, html } = await leerCuerpoClase(event)
  const datos = validar(esquemaPonencia, campos)
  const slug = String(campos.slug ?? '').trim() || slugificar(datos.titulo)
  if (!esSlugValido(slug)) throw createError({ statusCode: 400, statusMessage: 'Identificador no válido', message: 'Escribe un título con letras o números para generar el identificador.' })
  if (!datos.enlace && !html) throw createError({ statusCode: 400, statusMessage: 'Falta la presentación', message: 'Agrega el enlace de la presentación o sube su archivo HTML.' })

  const portada = datos.portada ?? (datos.enlace ? (await traerDatosEnlace(datos.enlace))?.portada : undefined)
  try {
    const ponencia = await crearPonencia(await useDb(), { ...datos, slug, portada, html })
    await revalidar(event, { ponencias: true })
    setResponseStatus(event, 201)
    return ponencia
  } catch (e) {
    const x = e as { code?: string, cause?: { code?: string } }
    if ((x.code ?? x.cause?.code) === '23505') {
      throw createError({ statusCode: 409, statusMessage: 'Identificador repetido', message: 'Ya hay una ponencia con ese identificador. Cambia el título o el identificador.' })
    }
    throw e
  }
})
