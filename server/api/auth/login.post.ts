import { z } from 'zod'

const esquemaLogin = z.object({ correo: z.string().max(200), clave: z.string().max(200) })
const limitador = limitadorIntentos(5, 15 * 60_000)

export default defineEventHandler(async (event) => {
  const { admin } = useRuntimeConfig(event)
  if (!admin.email || !admin.password) {
    throw createError({ statusCode: 503, statusMessage: 'El acceso al panel todavía no está configurado.' })
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'desconocida'
  if (limitador.bloqueado(ip)) {
    throw createError({ statusCode: 429, statusMessage: 'Demasiados intentos. Espera unos minutos y vuelve a probar.' })
  }

  const cuerpo = esquemaLogin.safeParse(await readBody(event))
  const correcto = cuerpo.success && credencialesValidas(cuerpo.data, { correo: admin.email, clave: admin.password })
  if (!correcto) {
    limitador.fallo(ip)
    await new Promise(resolver => setTimeout(resolver, 400))
    throw createError({ statusCode: 401, statusMessage: 'Correo o clave incorrectos.' })
  }

  limitador.reiniciar(ip)
  await setUserSession(event, { user: { correo: admin.email.trim().toLowerCase() } })
  setResponseStatus(event, 204)
  return null
})
