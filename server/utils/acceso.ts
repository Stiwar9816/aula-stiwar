import { createHash, timingSafeEqual } from 'node:crypto'

interface Credenciales { correo: string, clave: string }

const huella = (texto: string) => createHash('sha256').update(texto).digest()

/**
 * Compara en tiempo constante (sobre huellas del mismo largo) y evalúa siempre las dos partes,
 * así ni el tiempo de respuesta ni el mensaje dicen cuál de las dos falló.
 */
export function credencialesValidas(entrada: Credenciales, esperado: Credenciales): boolean {
  if (!esperado.correo || !esperado.clave) return false
  const correoOk = timingSafeEqual(huella(entrada.correo.trim().toLowerCase()), huella(esperado.correo.trim().toLowerCase()))
  const claveOk = timingSafeEqual(huella(entrada.clave), huella(esperado.clave))
  return correoOk && claveOk
}

/**
 * Cuenta fallos por clave (por ejemplo, la IP) dentro de una ventana de tiempo.
 * Vive en la memoria de la función: en Vercel no se comparte entre instancias, así que frena
 * ráfagas pero no es una barrera absoluta. Por eso la clave del panel debe ser larga.
 */
export function limitadorIntentos(maximo: number, ventanaMs: number) {
  const fallos = new Map<string, { cuenta: number, desde: number }>()

  function vigente(clave: string, ahora: number) {
    const f = fallos.get(clave)
    if (!f) return undefined
    if (ahora - f.desde > ventanaMs) {
      fallos.delete(clave)
      return undefined
    }
    return f
  }

  return {
    bloqueado: (clave: string, ahora = Date.now()) => (vigente(clave, ahora)?.cuenta ?? 0) >= maximo,
    fallo(clave: string, ahora = Date.now()) {
      const f = vigente(clave, ahora)
      if (f) f.cuenta++
      else fallos.set(clave, { cuenta: 1, desde: ahora })
    },
    reiniciar: (clave: string) => void fallos.delete(clave)
  }
}
