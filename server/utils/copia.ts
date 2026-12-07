import { unzipSync, strFromU8, strToU8, Zip, ZipDeflate, ZipPassThrough } from 'fflate'
import type { Adjunto, Materia, Ponencia, Presentacion } from '../../shared/types/contenido'
import type { Db } from './repositorio'
import {
  listarAdjuntosDeTodas, listarMaterias, listarPonencias, listarPresentaciones, obtenerAdjunto, obtenerClaseConHtml, obtenerPonenciaConHtml,
  restaurarAdjunto, restaurarClase, restaurarMateria, restaurarPonencia
} from './repositorio'

/** Si cambia el formato de la copia, sube este número: el restaurador sabrá qué leer. */
export const VERSION_COPIA = 1

interface DatosCopia {
  version: number
  creada: string
  materias: Materia[]
  clases: Array<Presentacion & { archivo: string }>
  ponencias: Array<Ponencia & { archivo?: string }>
  adjuntos: Array<Adjunto & { archivo: string }>
}

const LEEME = `COPIA DE SEGURIDAD DE AULA STIWAR

Qué hay aquí
- datos.json: materias, clases, ponencias y la lista de archivos, con todos sus datos.
- clases/<materia>/<número>.html: cada presentación, tal cual se subió. Se abre con doble clic en el navegador.
- ponencias/<identificador>.html: las ponencias con HTML propio.
- adjuntos/<id>/<nombre>: los talleres y guías de cada clase.

Cómo restaurarla
1. Abre una terminal en la carpeta del proyecto, con el archivo .env que tiene DATABASE_URL.
2. Ejecuta: pnpm db:restaurar ruta/de/esta-copia.zip
3. Las materias, clases, ponencias y archivos de la copia se crean o se actualizan. Lo que hoy esté en el sitio y no esté en la copia no se borra.
4. Las miniaturas no van en la copia: después de restaurar, genera las que falten desde Mantenimiento en el panel.
`

const ruta = (t: string) => t.replace(/[\\/:*?"<>|]/g, '_')
const nn = (n: number) => String(n).padStart(2, '0')

/**
 * Arma el ZIP de la copia y lo va entregando por partes, leyendo de la base de a una presentación,
 * para no tener todo en memoria y poder bajarlo aunque pese varios megas.
 */
export function crearCopia(db: Db, ahora = new Date()): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    async start(controlador) {
      const zip = new Zip((error, trozo, ultimo) => {
        if (error) return controlador.error(error)
        controlador.enqueue(trozo)
        if (ultimo) controlador.close()
      })
      const agregar = (nombre: string, datos: Uint8Array, comprimir = true) => {
        const f = comprimir ? new ZipDeflate(nombre, { level: 6 }) : new ZipPassThrough(nombre)
        zip.add(f)
        f.push(datos, true)
      }

      try {
        const [materias, clases, pons, adjuntos] = await Promise.all([
          listarMaterias(db), listarPresentaciones(db, {}), listarPonencias(db, {}), listarAdjuntosDeTodas(db)
        ])
        const datos: DatosCopia = { version: VERSION_COPIA, creada: ahora.toISOString(), materias: [], clases: [], ponencias: [], adjuntos: [] }
        datos.materias = materias.map(({ publicadas: _p, borradores: _b, ...m }) => m)

        for (const c of clases) {
          const completa = await obtenerClaseConHtml(db, c.materia, c.numero)
          if (!completa) continue
          const archivo = `clases/${ruta(c.materia)}/${nn(c.numero)}.html`
          agregar(archivo, strToU8(completa.html))
          const { tieneMiniatura: _m, ...meta } = c
          datos.clases.push({ ...meta, archivo })
        }
        for (const p of pons) {
          const completa = await obtenerPonenciaConHtml(db, p.slug)
          if (!completa) continue
          const { html, tieneHtml: _h, tieneMiniatura: _m, ...meta } = completa
          if (html) {
            const archivo = `ponencias/${ruta(p.slug)}.html`
            agregar(archivo, strToU8(html))
            datos.ponencias.push({ ...meta, tieneHtml: true, archivo })
          } else {
            datos.ponencias.push({ ...meta, tieneHtml: false })
          }
        }
        for (const a of adjuntos) {
          const completo = await obtenerAdjunto(db, a.id)
          if (!completo) continue
          const archivo = `adjuntos/${a.id}/${ruta(a.nombre)}`
          agregar(archivo, new Uint8Array(Buffer.from(completo.contenido, 'base64')), false)
          datos.adjuntos.push({ ...a, archivo })
        }

        agregar('datos.json', strToU8(JSON.stringify(datos, null, 2)))
        agregar('LEEME.txt', strToU8(LEEME))
        zip.end()
      } catch (e) {
        controlador.error(e)
      }
    }
  })
}

export interface ResumenRestauracion { materias: number, clases: number, ponencias: number, adjuntos: number }

/** Lee un ZIP de copia y crea o actualiza todo lo que trae. No borra nada que ya esté en la base. */
export async function restaurarCopia(db: Db, zip: Uint8Array): Promise<ResumenRestauracion> {
  const archivos = unzipSync(zip)
  const crudo = archivos['datos.json']
  if (!crudo) throw new Error('Este ZIP no es una copia de Aula Stiwar: falta datos.json.')
  const datos = JSON.parse(strFromU8(crudo)) as DatosCopia
  if (datos.version !== VERSION_COPIA) throw new Error(`La copia es de la versión ${datos.version} y este proyecto lee la ${VERSION_COPIA}.`)

  const leer = (archivo: string) => {
    const bytes = archivos[archivo]
    if (!bytes) throw new Error(`La copia está incompleta: falta «${archivo}».`)
    return bytes
  }
  // Primero se comprueba que todo esté, para no dejar la restauración a medias por un archivo faltante.
  for (const f of [...datos.clases, ...datos.adjuntos]) leer(f.archivo)
  for (const p of datos.ponencias) if (p.archivo) leer(p.archivo)

  for (const m of datos.materias) await restaurarMateria(db, m)
  for (const { archivo, ...c } of datos.clases) await restaurarClase(db, { ...c, html: strFromU8(leer(archivo)) })
  for (const { archivo, ...p } of datos.ponencias) await restaurarPonencia(db, { ...p, ...(archivo ? { html: strFromU8(leer(archivo)) } : {}) })
  for (const { archivo, ...a } of datos.adjuntos) await restaurarAdjunto(db, { ...a, contenido: Buffer.from(leer(archivo)).toString('base64') })

  return { materias: datos.materias.length, clases: datos.clases.length, ponencias: datos.ponencias.length, adjuntos: datos.adjuntos.length }
}
