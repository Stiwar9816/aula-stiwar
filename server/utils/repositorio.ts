import { and, asc, desc, eq, sql } from 'drizzle-orm'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import { adjuntos, materias, ponencias, presentaciones } from '../db/esquema'
import type { esquema } from '../db/esquema'
import type { Adjunto, ClaveIconoMateria, ColorMateria, EstadoPresentacion, Materia, MateriaConCuentas, Ponencia, Presentacion, Video } from '../../shared/types/contenido'

export type Db = PgDatabase<PgQueryResultHKT, typeof esquema>
export type DatosClase = Omit<Presentacion, 'numero'> & { html: string }

const aMateria = (f: typeof materias.$inferSelect): Materia => ({
  slug: f.slug,
  nombre: f.nombre,
  ...(f.etiqueta ? { etiqueta: f.etiqueta } : {}),
  descripcion: f.descripcion,
  icono: f.icono as ClaveIconoMateria,
  color: f.color as ColorMateria,
  orden: f.orden,
  ...(f.unidades?.length ? { unidades: f.unidades } : {})
})

const columnasClase = {
  materia: presentaciones.materia,
  numero: presentaciones.numero,
  titulo: presentaciones.titulo,
  resumen: presentaciones.resumen,
  fecha: presentaciones.fecha,
  estado: presentaciones.estado,
  tieneMiniatura: sql<boolean>`(${presentaciones.miniatura} is not null)`,
  unidad: presentaciones.unidad,
  videos: presentaciones.videos
}
const aClase = ({ unidad, videos, ...f }: { materia: string, numero: number, titulo: string, resumen: string, fecha: string, estado: string, tieneMiniatura: boolean, unidad: string | null, videos: Video[] | null }): Presentacion => ({
  ...f,
  estado: f.estado as EstadoPresentacion,
  tieneMiniatura: Boolean(f.tieneMiniatura),
  ...(unidad ? { unidad } : {}),
  ...(videos?.length ? { videos } : {})
})

function codigoError(e: unknown): string | undefined {
  const x = e as { code?: string, cause?: { code?: string } }
  return x?.code ?? x?.cause?.code
}

// ---- Materias ----

export async function listarMaterias(db: Db): Promise<MateriaConCuentas[]> {
  const filas = await db
    .select({
      materia: materias,
      publicadas: sql<number>`count(${presentaciones.numero}) filter (where ${presentaciones.estado} = 'publicada')::int`,
      borradores: sql<number>`count(${presentaciones.numero}) filter (where ${presentaciones.estado} = 'borrador')::int`
    })
    .from(materias)
    .leftJoin(presentaciones, eq(presentaciones.materia, materias.slug))
    .groupBy(materias.slug)
    .orderBy(asc(materias.orden), asc(materias.slug))
  return filas.map(f => ({ ...aMateria(f.materia), publicadas: f.publicadas, borradores: f.borradores }))
}

export async function obtenerMateria(db: Db, slug: string): Promise<Materia | null> {
  const [fila] = await db.select().from(materias).where(eq(materias.slug, slug))
  return fila ? aMateria(fila) : null
}

export async function crearMateria(db: Db, m: Materia): Promise<Materia> {
  const [fila] = await db.insert(materias).values({
    slug: m.slug,
    nombre: m.nombre,
    etiqueta: m.etiqueta || null,
    descripcion: m.descripcion,
    icono: m.icono,
    color: m.color,
    orden: sql`(select coalesce(max(${materias.orden}), -1) + 1 from ${materias})`
  }).returning()
  return aMateria(fila!)
}

export async function actualizarMateria(db: Db, slug: string, parcial: Partial<Omit<Materia, 'slug' | 'orden'>>): Promise<Materia | null> {
  const cambios = {
    ...(parcial.nombre !== undefined && { nombre: parcial.nombre }),
    ...(parcial.etiqueta !== undefined && { etiqueta: parcial.etiqueta || null }),
    ...(parcial.descripcion !== undefined && { descripcion: parcial.descripcion }),
    ...(parcial.icono !== undefined && { icono: parcial.icono }),
    ...(parcial.color !== undefined && { color: parcial.color }),
    ...(parcial.unidades !== undefined && { unidades: parcial.unidades })
  }
  if (Object.keys(cambios).length === 0) return obtenerMateria(db, slug)
  const [fila] = await db.update(materias).set(cambios).where(eq(materias.slug, slug)).returning()
  return fila ? aMateria(fila) : null
}

/** Cambia el nombre de una unidad en la lista de la materia y en todas las clases que la usan. */
export async function renombrarUnidad(db: Db, slug: string, de: string, a: string): Promise<void> {
  const materia = await obtenerMateria(db, slug)
  if (!materia) return
  if (materia.unidades?.includes(de)) {
    await db.update(materias).set({ unidades: materia.unidades.map(u => (u === de ? a : u)) }).where(eq(materias.slug, slug))
  }
  await db.update(presentaciones).set({ unidad: a }).where(and(eq(presentaciones.materia, slug), eq(presentaciones.unidad, de)))
}

/** Saca una unidad de la lista de la materia; sus clases se quedan sin unidad. */
export async function quitarUnidad(db: Db, slug: string, nombre: string): Promise<void> {
  const materia = await obtenerMateria(db, slug)
  if (!materia) return
  if (materia.unidades?.includes(nombre)) {
    await db.update(materias).set({ unidades: materia.unidades.filter(u => u !== nombre) }).where(eq(materias.slug, slug))
  }
  await db.update(presentaciones).set({ unidad: null }).where(and(eq(presentaciones.materia, slug), eq(presentaciones.unidad, nombre)))
}

/** Borra la materia y, por cascada, sus clases. Devuelve cuántas clases se fueron. */
export async function borrarMateria(db: Db, slug: string): Promise<number> {
  const [{ total } = { total: 0 }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(presentaciones)
    .where(eq(presentaciones.materia, slug))
  await db.delete(materias).where(eq(materias.slug, slug))
  return total
}

/** Sin transacción (el driver HTTP de Neon no las ofrece): son pocas materias y cada UPDATE es independiente. */
export async function reordenarMaterias(db: Db, slugs: string[]): Promise<void> {
  for (const [orden, slug] of slugs.entries()) {
    await db.update(materias).set({ orden }).where(eq(materias.slug, slug))
  }
}

// ---- Presentaciones ----

export async function listarPresentaciones(db: Db, opciones: { materia?: string, soloPublicadas?: boolean }): Promise<Presentacion[]> {
  const condiciones = [
    opciones.materia ? eq(presentaciones.materia, opciones.materia) : undefined,
    opciones.soloPublicadas ? eq(presentaciones.estado, 'publicada') : undefined
  ]
  const filas = await db
    .select(columnasClase)
    .from(presentaciones)
    .where(and(...condiciones))
    .orderBy(asc(presentaciones.materia), asc(presentaciones.numero))
  return filas.map(aClase)
}

export async function obtenerPresentacion(db: Db, materia: string, numero: number): Promise<Presentacion | null> {
  const [fila] = await db.select(columnasClase).from(presentaciones)
    .where(and(eq(presentaciones.materia, materia), eq(presentaciones.numero, numero)))
  return fila ? aClase(fila) : null
}

/** Para el panel: la clase con su HTML, sea cual sea su estado. */
export async function obtenerClaseConHtml(db: Db, materia: string, numero: number): Promise<(Presentacion & { html: string }) | null> {
  const [fila] = await db.select({ ...columnasClase, html: presentaciones.html }).from(presentaciones)
    .where(and(eq(presentaciones.materia, materia), eq(presentaciones.numero, numero)))
  return fila ? { ...aClase(fila), html: fila.html } : null
}

/** Para el público: solo si la clase existe y está publicada. */
export async function obtenerHtmlPublicado(db: Db, materia: string, numero: number): Promise<{ html: string, actualizado: Date, titulo: string, resumen: string, tieneMiniatura: boolean } | null> {
  const [fila] = await db
    .select({
      html: presentaciones.html,
      actualizado: presentaciones.actualizadoEn,
      titulo: presentaciones.titulo,
      resumen: presentaciones.resumen,
      tieneMiniatura: columnasClase.tieneMiniatura
    })
    .from(presentaciones)
    .where(and(eq(presentaciones.materia, materia), eq(presentaciones.numero, numero), eq(presentaciones.estado, 'publicada')))
  return fila ?? null
}

/** El número lo asigna la base (máximo + 1 de la materia) en una sola sentencia; si dos altas chocan, se reintenta. */
export async function crearPresentacion(db: Db, datos: DatosClase): Promise<Presentacion> {
  for (let intento = 0; ; intento++) {
    try {
      const [fila] = await db.insert(presentaciones).values({
        materia: datos.materia,
        numero: sql`(select coalesce(max(${presentaciones.numero}), 0) + 1 from ${presentaciones} where ${presentaciones.materia} = ${datos.materia})`,
        titulo: datos.titulo,
        resumen: datos.resumen,
        fecha: datos.fecha,
        estado: datos.estado,
        html: datos.html,
        unidad: datos.unidad || null,
        videos: datos.videos ?? []
      }).returning(columnasClase)
      return aClase(fila!)
    } catch (e) {
      if (codigoError(e) !== '23505' || intento >= 2) throw e
    }
  }
}

export async function actualizarPresentacion(
  db: Db,
  materia: string,
  numero: number,
  parcial: Partial<Pick<Presentacion, 'titulo' | 'resumen' | 'fecha' | 'estado' | 'unidad' | 'videos'>> & { html?: string }
): Promise<Presentacion | null> {
  const [fila] = await db.update(presentaciones)
    .set({
      ...(parcial.titulo !== undefined && { titulo: parcial.titulo }),
      ...(parcial.resumen !== undefined && { resumen: parcial.resumen }),
      ...(parcial.fecha !== undefined && { fecha: parcial.fecha }),
      ...(parcial.estado !== undefined && { estado: parcial.estado }),
      ...(parcial.unidad !== undefined && { unidad: parcial.unidad || null }),
      ...(parcial.videos !== undefined && { videos: parcial.videos }),
      // Un HTML nuevo invalida la miniatura: el panel genera otra y la guarda aparte.
      ...(parcial.html !== undefined && { html: parcial.html, miniatura: null, actualizadoEn: new Date() })
    })
    .where(and(eq(presentaciones.materia, materia), eq(presentaciones.numero, numero)))
    .returning(columnasClase)
  return fila ? aClase(fila) : null
}

/** Guarda (o quita, con null) la miniatura JPEG en base64 de una clase. */
export async function guardarMiniaturaClase(db: Db, materia: string, numero: number, jpegBase64: string | null): Promise<boolean> {
  const filas = await db.update(presentaciones).set({ miniatura: jpegBase64 })
    .where(and(eq(presentaciones.materia, materia), eq(presentaciones.numero, numero)))
    .returning({ numero: presentaciones.numero })
  return filas.length > 0
}

/** La miniatura de una clase publicada, o null. */
export async function obtenerMiniaturaClase(db: Db, materia: string, numero: number): Promise<{ jpegBase64: string, actualizado: Date } | null> {
  const [fila] = await db.select({ m: presentaciones.miniatura, actualizado: presentaciones.actualizadoEn }).from(presentaciones)
    .where(and(eq(presentaciones.materia, materia), eq(presentaciones.numero, numero), eq(presentaciones.estado, 'publicada')))
  return fila?.m ? { jpegBase64: fila.m, actualizado: fila.actualizado } : null
}

export async function borrarPresentacion(db: Db, materia: string, numero: number): Promise<boolean> {
  const filas = await db.delete(presentaciones)
    .where(and(eq(presentaciones.materia, materia), eq(presentaciones.numero, numero)))
    .returning({ numero: presentaciones.numero })
  return filas.length > 0
}

// ---- Ponencias ----

export type DatosPonencia = Omit<Ponencia, 'tieneHtml'> & { html?: string }

const columnasPonencia = {
  slug: ponencias.slug,
  titulo: ponencias.titulo,
  resumen: ponencias.resumen,
  evento: ponencias.evento,
  lugar: ponencias.lugar,
  anio: ponencias.anio,
  fecha: ponencias.fecha,
  enlace: ponencias.enlace,
  portada: ponencias.portada,
  tieneHtml: sql<boolean>`(${ponencias.html} is not null)`,
  tieneMiniatura: sql<boolean>`(${ponencias.miniatura} is not null)`,
  estado: ponencias.estado
}

type FilaPonencia = { [K in keyof typeof columnasPonencia]: unknown }
// Lo que no tiene dato no aparece en el objeto (igual que la etiqueta de una materia).
const aPonencia = (f: FilaPonencia): Ponencia => ({
  slug: f.slug as string,
  titulo: f.titulo as string,
  resumen: f.resumen as string,
  ...(f.evento ? { evento: f.evento as string } : {}),
  ...(f.lugar ? { lugar: f.lugar as string } : {}),
  ...(f.anio != null ? { anio: f.anio as number } : {}),
  ...(f.fecha ? { fecha: f.fecha as string } : {}),
  ...(f.enlace ? { enlace: f.enlace as string } : {}),
  ...(f.portada ? { portada: f.portada as string } : {}),
  tieneHtml: Boolean(f.tieneHtml),
  tieneMiniatura: Boolean(f.tieneMiniatura),
  estado: f.estado as EstadoPresentacion
})

export async function listarPonencias(db: Db, opciones: { soloPublicadas?: boolean }): Promise<Ponencia[]> {
  const filas = await db
    .select(columnasPonencia)
    .from(ponencias)
    .where(opciones.soloPublicadas ? eq(ponencias.estado, 'publicada') : undefined)
    .orderBy(sql`${ponencias.anio} desc nulls last`, sql`${ponencias.fecha} desc nulls last`, desc(ponencias.actualizadoEn))
  return filas.map(aPonencia)
}

export async function obtenerPonencia(db: Db, slug: string): Promise<Ponencia | null> {
  const [fila] = await db.select(columnasPonencia).from(ponencias).where(eq(ponencias.slug, slug))
  return fila ? aPonencia(fila) : null
}

/** Para el panel: la ponencia con su HTML, si lo tiene. */
export async function obtenerPonenciaConHtml(db: Db, slug: string): Promise<(Ponencia & { html?: string }) | null> {
  const [fila] = await db.select({ ...columnasPonencia, html: ponencias.html }).from(ponencias).where(eq(ponencias.slug, slug))
  return fila ? { ...aPonencia(fila), ...(fila.html ? { html: fila.html } : {}) } : null
}

/** Para el público: solo si la ponencia está publicada y tiene HTML propio. */
export async function obtenerHtmlPonenciaPublicada(db: Db, slug: string): Promise<{ html: string, actualizado: Date, titulo: string, resumen: string, tieneMiniatura: boolean } | null> {
  const [fila] = await db
    .select({
      html: ponencias.html,
      actualizado: ponencias.actualizadoEn,
      titulo: ponencias.titulo,
      resumen: ponencias.resumen,
      tieneMiniatura: columnasPonencia.tieneMiniatura
    })
    .from(ponencias)
    .where(and(eq(ponencias.slug, slug), eq(ponencias.estado, 'publicada')))
  return fila?.html ? { html: fila.html, actualizado: fila.actualizado, titulo: fila.titulo, resumen: fila.resumen, tieneMiniatura: Boolean(fila.tieneMiniatura) } : null
}

/** Guarda (o quita, con null) la miniatura JPEG en base64 de una ponencia con HTML propio. */
export async function guardarMiniaturaPonencia(db: Db, slug: string, jpegBase64: string | null): Promise<boolean> {
  const filas = await db.update(ponencias).set({ miniatura: jpegBase64 }).where(eq(ponencias.slug, slug)).returning({ slug: ponencias.slug })
  return filas.length > 0
}

export async function obtenerMiniaturaPonencia(db: Db, slug: string): Promise<{ jpegBase64: string, actualizado: Date } | null> {
  const [fila] = await db.select({ m: ponencias.miniatura, actualizado: ponencias.actualizadoEn }).from(ponencias)
    .where(and(eq(ponencias.slug, slug), eq(ponencias.estado, 'publicada')))
  return fila?.m ? { jpegBase64: fila.m, actualizado: fila.actualizado } : null
}

/** Falla con el error 23505 de Postgres si el identificador ya existe. */
export async function crearPonencia(db: Db, d: DatosPonencia): Promise<Ponencia> {
  const [fila] = await db.insert(ponencias).values({
    slug: d.slug,
    titulo: d.titulo,
    resumen: d.resumen,
    evento: d.evento ?? null,
    lugar: d.lugar ?? null,
    anio: d.anio ?? null,
    fecha: d.fecha ?? null,
    enlace: d.enlace ?? null,
    portada: d.portada ?? null,
    html: d.html ?? null,
    estado: d.estado
  }).returning(columnasPonencia)
  return aPonencia(fila!)
}

type CambiosPonencia = Partial<DatosPonencia> & { quitarHtml?: boolean }

/** Una clave presente con valor `undefined` borra ese dato; una clave ausente no lo toca. El HTML solo cambia si llega uno nuevo o `quitarHtml`. */
export async function actualizarPonencia(db: Db, slug: string, c: CambiosPonencia): Promise<Ponencia | null> {
  const borrable = <K extends 'evento' | 'lugar' | 'anio' | 'fecha' | 'enlace' | 'portada'>(k: K) =>
    k in c ? { [k]: c[k] ?? null } : {}
  const cambios = {
    ...(c.titulo !== undefined && { titulo: c.titulo }),
    ...(c.resumen !== undefined && { resumen: c.resumen }),
    ...(c.estado !== undefined && { estado: c.estado }),
    ...borrable('evento'), ...borrable('lugar'), ...borrable('anio'),
    ...borrable('fecha'), ...borrable('enlace'), ...borrable('portada'),
    ...(c.html !== undefined && { html: c.html, miniatura: null, actualizadoEn: new Date() }),
    ...(c.quitarHtml && c.html === undefined && { html: null, miniatura: null, actualizadoEn: new Date() })
  }
  if (Object.keys(cambios).length === 0) return obtenerPonencia(db, slug)
  const [fila] = await db.update(ponencias).set(cambios).where(eq(ponencias.slug, slug)).returning(columnasPonencia)
  return fila ? aPonencia(fila) : null
}

export async function borrarPonencia(db: Db, slug: string): Promise<boolean> {
  const filas = await db.delete(ponencias).where(eq(ponencias.slug, slug)).returning({ slug: ponencias.slug })
  return filas.length > 0
}

// ---- Adjuntos ----

const columnasAdjunto = {
  id: adjuntos.id,
  materia: adjuntos.materia,
  numero: adjuntos.numero,
  nombre: adjuntos.nombre,
  tipo: adjuntos.tipo,
  tamano: adjuntos.tamano,
  creadoEn: adjuntos.creadoEn
}
const aAdjunto = (f: { id: string, materia: string, numero: number, nombre: string, tipo: string, tamano: number, creadoEn: Date }): Adjunto => ({
  ...f, creadoEn: f.creadoEn.toISOString()
})

export interface DatosAdjunto { materia: string, numero: number, nombre: string, tipo: string, tamano: number, contenido: string }

/** Los adjuntos de una clase, sin su contenido (para el panel). */
export async function listarAdjuntos(db: Db, materia: string, numero: number): Promise<Adjunto[]> {
  const filas = await db.select(columnasAdjunto).from(adjuntos)
    .where(and(eq(adjuntos.materia, materia), eq(adjuntos.numero, numero)))
    .orderBy(asc(adjuntos.nombre))
  return filas.map(aAdjunto)
}

/** Todos los adjuntos de las clases publicadas de una materia (para el público). */
export async function listarMateriales(db: Db, materia: string): Promise<Adjunto[]> {
  const filas = await db.select(columnasAdjunto).from(adjuntos)
    .innerJoin(presentaciones, and(eq(presentaciones.materia, adjuntos.materia), eq(presentaciones.numero, adjuntos.numero)))
    .where(and(eq(adjuntos.materia, materia), eq(presentaciones.estado, 'publicada')))
    .orderBy(asc(adjuntos.numero), asc(adjuntos.nombre))
  return filas.map(aAdjunto)
}

export async function contarAdjuntos(db: Db, materia: string, numero: number): Promise<number> {
  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)::int` }).from(adjuntos)
    .where(and(eq(adjuntos.materia, materia), eq(adjuntos.numero, numero)))
  return total
}

export async function crearAdjunto(db: Db, d: DatosAdjunto): Promise<Adjunto> {
  const [fila] = await db.insert(adjuntos).values(d).returning(columnasAdjunto)
  return aAdjunto(fila!)
}

/** El archivo completo. Con `soloPublicado`, solo si su clase está publicada. */
export async function obtenerAdjunto(db: Db, id: string, opciones: { soloPublicado?: boolean } = {}): Promise<(Adjunto & { contenido: string }) | null> {
  const filas = await db.select({ ...columnasAdjunto, contenido: adjuntos.contenido, estado: presentaciones.estado }).from(adjuntos)
    .innerJoin(presentaciones, and(eq(presentaciones.materia, adjuntos.materia), eq(presentaciones.numero, adjuntos.numero)))
    .where(eq(adjuntos.id, id))
  const fila = filas[0]
  if (!fila || (opciones.soloPublicado && fila.estado !== 'publicada')) return null
  const { estado: _estado, ...resto } = fila
  return { ...aAdjunto(resto), contenido: fila.contenido }
}

export async function borrarAdjunto(db: Db, id: string): Promise<boolean> {
  const filas = await db.delete(adjuntos).where(eq(adjuntos.id, id)).returning({ id: adjuntos.id })
  return filas.length > 0
}

/** Todos los adjuntos de clases publicadas, con el nombre de la materia (para el buscador). */
export async function listarTodosMateriales(db: Db): Promise<Adjunto[]> {
  const filas = await db.select(columnasAdjunto).from(adjuntos)
    .innerJoin(presentaciones, and(eq(presentaciones.materia, adjuntos.materia), eq(presentaciones.numero, adjuntos.numero)))
    .where(eq(presentaciones.estado, 'publicada'))
    .orderBy(asc(adjuntos.materia), asc(adjuntos.numero), asc(adjuntos.nombre))
  return filas.map(aAdjunto)
}

/** Lo que debe aparecer en el sitemap: clases publicadas y ponencias publicadas con HTML propio, con su última modificación. */
export async function listarParaSitemap(db: Db): Promise<{
  clases: Array<{ materia: string, numero: number, actualizado: Date }>
  ponencias: Array<{ slug: string, actualizado: Date }>
}> {
  const [clases, pons] = await Promise.all([
    db.select({ materia: presentaciones.materia, numero: presentaciones.numero, actualizado: presentaciones.actualizadoEn })
      .from(presentaciones).where(eq(presentaciones.estado, 'publicada')).orderBy(asc(presentaciones.materia), asc(presentaciones.numero)),
    db.select({ slug: ponencias.slug, actualizado: ponencias.actualizadoEn })
      .from(ponencias).where(and(eq(ponencias.estado, 'publicada'), sql`${ponencias.html} is not null`)).orderBy(asc(ponencias.slug))
  ])
  return { clases, ponencias: pons }
}

// ---- Copias de seguridad ----

/** Todos los adjuntos, de clases publicadas o no (para la copia de seguridad). */
export async function listarAdjuntosDeTodas(db: Db): Promise<Adjunto[]> {
  const filas = await db.select(columnasAdjunto).from(adjuntos).orderBy(asc(adjuntos.materia), asc(adjuntos.numero), asc(adjuntos.nombre))
  return filas.map(aAdjunto)
}

/** Crea la materia o, si ya existe, la deja como estaba en la copia (incluido su orden). */
export async function restaurarMateria(db: Db, m: Materia): Promise<void> {
  const valores = { nombre: m.nombre, etiqueta: m.etiqueta || null, descripcion: m.descripcion, icono: m.icono, color: m.color, orden: m.orden, unidades: m.unidades ?? [] }
  await db.insert(materias).values({ slug: m.slug, ...valores }).onConflictDoUpdate({ target: materias.slug, set: valores })
}

export async function restaurarClase(db: Db, c: Presentacion & { html: string }): Promise<void> {
  const valores = {
    titulo: c.titulo, resumen: c.resumen, fecha: c.fecha, estado: c.estado, html: c.html, miniatura: null,
    unidad: c.unidad || null, videos: c.videos ?? [], actualizadoEn: new Date()
  }
  await db.insert(presentaciones).values({ materia: c.materia, numero: c.numero, ...valores })
    .onConflictDoUpdate({ target: [presentaciones.materia, presentaciones.numero], set: valores })
}

export async function restaurarPonencia(db: Db, p: Ponencia & { html?: string }): Promise<void> {
  const valores = {
    titulo: p.titulo, resumen: p.resumen, evento: p.evento ?? null, lugar: p.lugar ?? null, anio: p.anio ?? null, fecha: p.fecha ?? null,
    enlace: p.enlace ?? null, portada: p.portada ?? null, html: p.html ?? null, miniatura: null, estado: p.estado, actualizadoEn: new Date()
  }
  await db.insert(ponencias).values({ slug: p.slug, ...valores }).onConflictDoUpdate({ target: ponencias.slug, set: valores })
}

export async function restaurarAdjunto(db: Db, a: Adjunto & { contenido: string }): Promise<void> {
  const valores = { materia: a.materia, numero: a.numero, nombre: a.nombre, tipo: a.tipo, tamano: a.tamano, contenido: a.contenido, creadoEn: new Date(a.creadoEn) }
  await db.insert(adjuntos).values({ id: a.id, ...valores }).onConflictDoUpdate({ target: adjuntos.id, set: valores })
}
