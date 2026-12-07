export const LIMITE_HTML_BYTES = 4_000_000

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_SLUG = 60

export function esSlugValido(slug: string): boolean {
  return slug.length > 0 && slug.length <= MAX_SLUG && SLUG.test(slug)
}

/** Texto libre a slug: minúsculas, sin tildes, guiones entre palabras, máximo 60 caracteres. */
export function slugificar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG)
    .replace(/-+$/g, '')
}

export type ResultadoHtml = { ok: true } | { ok: false, motivo: string }

export function validarHtml(texto: string): ResultadoHtml {
  if (!texto.trim()) return { ok: false, motivo: 'El archivo está vacío.' }
  if (new TextEncoder().encode(texto).length > LIMITE_HTML_BYTES) {
    return { ok: false, motivo: 'El archivo pesa más de 4 MB.' }
  }
  if (!/<!doctype\s+html|<html[\s>]/i.test(texto)) {
    return { ok: false, motivo: 'El archivo no parece una presentación HTML.' }
  }
  return { ok: true }
}

/** Número de la próxima clase de una materia: el máximo actual más uno. */
export function siguienteNumero(numeros: number[]): number {
  return numeros.length ? Math.max(...numeros) + 1 : 1
}
