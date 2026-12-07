import { LIMITE_HTML_BYTES } from './validacion'

export const LIMITE_ADJUNTO_BYTES = 4_000_000
export const MAX_ADJUNTOS_POR_CLASE = 30

/** 1 234 567 → «1,2 MB». Pensado para mostrar pesos en pantalla. */
export function formatoPeso(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1).replace('.', ',')} MB`
  return `${Math.max(1, Math.round(bytes / 1000))} KB`
}

const extension = (nombre: string) => /\.([a-z0-9]{1,8})$/i.exec(nombre)?.[1]?.toLowerCase() ?? ''

/** Solo el nombre del archivo: sin rutas, sin caracteres que dan problemas, de 120 letras como máximo. */
export function limpiarNombreArchivo(nombre: string): string {
  const base = nombre.split(/[\\/]/).pop() ?? ''
  const limpio = base
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F"*:<>?|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '')
  if (!limpio) return 'archivo'
  if (limpio.length <= 120) return limpio
  const ext = extension(limpio)
  const sufijo = ext ? `.${ext}` : ''
  return limpio.slice(0, 120 - sufijo.length).trimEnd() + sufijo
}

const PROHIBIDOS = new Set(['exe', 'msi', 'bat', 'cmd', 'com', 'scr', 'vbs', 'dll', 'apk'])

const TIPOS: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  txt: 'text/plain; charset=utf-8',
  md: 'text/plain; charset=utf-8',
  csv: 'text/csv; charset=utf-8',
  json: 'application/json',
  zip: 'application/zip',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  sql: 'text/plain; charset=utf-8',
  sh: 'text/plain; charset=utf-8',
  py: 'text/plain; charset=utf-8',
  js: 'text/plain; charset=utf-8',
  ts: 'text/plain; charset=utf-8',
  java: 'text/plain; charset=utf-8',
  c: 'text/plain; charset=utf-8',
  cpp: 'text/plain; charset=utf-8'
}
const SE_ABRE_EN_EL_NAVEGADOR = new Set(['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'txt', 'md', 'csv'])

/** Cómo se entrega un adjunto. El tipo sale de la extensión, nunca de lo que diga quien lo subió. */
export function formaDeEntrega(nombre: string): { tipo: string, enLinea: boolean } {
  const ext = extension(nombre)
  return { tipo: TIPOS[ext] ?? 'application/octet-stream', enLinea: SE_ABRE_EN_EL_NAVEGADOR.has(ext) }
}

export type ResultadoArchivo = { ok: true } | { ok: false, motivo: string }

export function validarAdjunto(nombre: string, bytes: number): ResultadoArchivo {
  const ext = extension(nombre)
  if (bytes === 0) return { ok: false, motivo: `«${nombre}» está vacío (0 bytes).` }
  if (bytes > LIMITE_ADJUNTO_BYTES) {
    return { ok: false, motivo: `«${nombre}» pesa ${formatoPeso(bytes)} y cada archivo puede pesar hasta ${formatoPeso(LIMITE_ADJUNTO_BYTES)}. Comprímelo o divídelo en partes.` }
  }
  if (PROHIBIDOS.has(ext)) {
    return { ok: false, motivo: `«${nombre}» es un archivo .${ext}. Los ejecutables no se pueden adjuntar; si es un instalador, comparte mejor el enlace de descarga oficial.` }
  }
  return { ok: true }
}

// ---- Presentaciones HTML ----

const FIRMAS: Array<{ firma: number[], nombre: string }> = [
  { firma: [0x25, 0x50, 0x44, 0x46], nombre: 'un PDF' },
  { firma: [0x50, 0x4B, 0x03, 0x04], nombre: 'un archivo comprimido (ZIP, PPTX o DOCX)' },
  { firma: [0x89, 0x50, 0x4E, 0x47], nombre: 'una imagen PNG' },
  { firma: [0xFF, 0xD8, 0xFF], nombre: 'una imagen JPG' },
  { firma: [0x47, 0x49, 0x46, 0x38], nombre: 'una imagen GIF' },
  { firma: [0xD0, 0xCF, 0x11, 0xE0], nombre: 'un documento antiguo de Office (DOC, PPT o XLS)' }
]

const comienzaCon = (b: Uint8Array, firma: number[]) => firma.every((v, i) => b[i] === v)

const OTROS_FORMATOS: Record<string, string> = {
  pdf: 'un PDF',
  ppt: 'una presentación de PowerPoint',
  pptx: 'una presentación de PowerPoint',
  zip: 'un archivo comprimido',
  md: 'un archivo de texto Markdown',
  txt: 'un archivo de texto',
  key: 'una presentación de Keynote'
}

/**
 * Dice exactamente por qué un archivo no sirve como presentación, o `ok`.
 * Se usa en el navegador (antes de enviarlo) y en el servidor (por si acaso), con las mismas palabras.
 */
export function diagnosticarArchivoHtml(nombre: string, bytes: Uint8Array): ResultadoArchivo & { texto?: string } {
  const ext = extension(nombre)
  if (ext !== 'html' && ext !== 'htm') {
    const que = OTROS_FORMATOS[ext]
    return {
      ok: false,
      motivo: que
        ? `«${nombre}» es ${que}, no una página web. Exporta la presentación como HTML y sube ese archivo.`
        : `«${nombre}» no termina en .html. Sube la presentación exportada como página web (.html).`
    }
  }
  if (bytes.length === 0) return { ok: false, motivo: `«${nombre}» está vacío (0 bytes). Revisa que la exportación haya terminado bien.` }
  if (bytes.length > LIMITE_HTML_BYTES) {
    return { ok: false, motivo: `«${nombre}» pesa ${formatoPeso(bytes.length)} y el máximo es ${formatoPeso(LIMITE_HTML_BYTES)}. Lo más común es que pesen las imágenes: comprímelas o usa menos resolución.` }
  }
  const binario = FIRMAS.find(f => comienzaCon(bytes, f.firma))
  if (binario) {
    return { ok: false, motivo: `Aunque se llama «${nombre}», por dentro es ${binario.nombre}, no una página web. Exporta de nuevo como HTML.` }
  }
  if ((bytes[0] === 0xFF && bytes[1] === 0xFE) || (bytes[0] === 0xFE && bytes[1] === 0xFF)) {
    return { ok: false, motivo: `«${nombre}» está guardado en UTF-16. Ábrelo en tu editor y guárdalo de nuevo como UTF-8.` }
  }
  if (bytes.subarray(0, 4096).includes(0)) {
    return { ok: false, motivo: `«${nombre}» tiene bytes nulos, señal de que es un archivo binario y no texto HTML.` }
  }
  let texto: string
  try {
    texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return { ok: false, motivo: `«${nombre}» no está codificado en UTF-8 (probablemente Windows-1252 o Latin-1) y las tildes se verían mal. Ábrelo en tu editor y guárdalo como UTF-8.` }
  }
  if (!/<!doctype\s+html|<html[\s>]/i.test(texto)) {
    return { ok: false, motivo: `En «${nombre}» no aparece <!DOCTYPE html> ni la etiqueta <html>. Si es solo un fragmento, envuélvelo en una página completa.` }
  }
  return { ok: true, texto }
}

/** Avisos que no impiden subir el archivo, pero que explican por qué algo podría no verse. */
export function advertenciasHtml(texto: string): string[] {
  const avisos: string[] = []
  const locales = new Set<string>()
  const patron = /(?:src|href)\s*=\s*["'](?!https?:|data:|#|mailto:|tel:|\/\/|javascript:|blob:)([^"']+?\.(?:png|jpe?g|gif|svg|webp|css|js|mp4|webm|woff2?|ttf))["']/gi
  for (const m of texto.matchAll(patron)) {
    locales.add(m[1]!)
    if (locales.size >= 4) break
  }
  if (locales.size) {
    const lista = [...locales].slice(0, 3).map(x => `«${x}»`).join(', ')
    avisos.push(`El archivo llama a ${locales.size > 3 ? 'varios archivos' : 'archivos'} que no viajan con él (${lista}). En el sitio no se van a ver: incrústalos dentro del HTML o usa direcciones https://.`)
  }
  return avisos
}
