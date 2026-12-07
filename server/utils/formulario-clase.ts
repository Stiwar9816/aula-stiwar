import { diagnosticarArchivoHtml } from '../../shared/utils/archivos'

export class ErrorFormulario extends Error {}

interface Parte { name?: string, filename?: string, data: Buffer }

/**
 * Separa lo que llega en un formulario multipart: los campos de texto (recortados) y, si se eligió,
 * el archivo `archivo`, ya comprobado como HTML (con el motivo exacto si no sirve). No guarda nada.
 */
export function leerFormularioClase(partes: Parte[]): { campos: Record<string, string>, html?: string } {
  const campos: Record<string, string> = {}
  let html: string | undefined

  for (const parte of partes) {
    if (!parte.name) continue
    if (parte.name !== 'archivo') {
      campos[parte.name] = parte.data.toString('utf8').trim()
      continue
    }
    // Sin nombre de archivo: el navegador mandó la parte vacía porque no se eligió nada.
    if (!parte.filename) continue

    const r = diagnosticarArchivoHtml(parte.filename, parte.data)
    if (!r.ok) throw new ErrorFormulario(r.motivo)
    html = r.texto
  }
  return { campos, html }
}
