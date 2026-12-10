import { beforeEach, describe, expect, it } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { esquema } from '../../../server/db/esquema'
import * as repo from '../../../server/utils/repositorio'
import type { Materia } from '../../../shared/types/contenido'

const HTML = '<!DOCTYPE html><html><body>hola</body></html>'
const materia = (slug: string, extra: Partial<Materia> = {}): Materia => ({
  slug, nombre: slug.toUpperCase(), descripcion: 'desc', icono: 'codigo', color: 1, orden: 0, ...extra
})
const clase = (m: string, estado: 'publicada' | 'borrador' = 'publicada', titulo = 'Clase') => ({
  materia: m, titulo, resumen: 'r', fecha: '2026-03-01', estado, html: HTML
})

let db: repo.Db
beforeEach(async () => {
  const d = drizzle(new PGlite(), { schema: esquema })
  await migrate(d, { migrationsFolder: './server/db/migraciones' })
  db = d as unknown as repo.Db
})

describe('materias', () => {
  it('crea y lista con cuentas en cero', async () => {
    await repo.crearMateria(db, materia('a'))
    const lista = await repo.listarMaterias(db)
    expect(lista).toHaveLength(1)
    expect(lista[0]).toMatchObject({ slug: 'a', publicadas: 0, borradores: 0 })
  })

  it('cuenta publicadas y borradores por separado', async () => {
    await repo.crearMateria(db, materia('a'))
    await repo.crearPresentacion(db, clase('a'))
    await repo.crearPresentacion(db, clase('a', 'borrador'))
    expect((await repo.listarMaterias(db))[0]).toMatchObject({ publicadas: 1, borradores: 1 })
  })

  it('asigna el orden al final y reordena', async () => {
    await repo.crearMateria(db, materia('a'))
    await repo.crearMateria(db, materia('b'))
    await repo.crearMateria(db, materia('c'))
    expect((await repo.listarMaterias(db)).map(m => m.slug)).toEqual(['a', 'b', 'c'])
    await repo.reordenarMaterias(db, ['c', 'a', 'b'])
    expect((await repo.listarMaterias(db)).map(m => m.slug)).toEqual(['c', 'a', 'b'])
  })

  it('edita sin cambiar el slug y devuelve null si no existe', async () => {
    await repo.crearMateria(db, materia('a'))
    expect((await repo.actualizarMateria(db, 'a', { nombre: 'Nuevo' }))?.nombre).toBe('Nuevo')
    expect(await repo.actualizarMateria(db, 'zzz', { nombre: 'x' })).toBeNull()
  })

  it('borrar devuelve cuántas clases se fueron y no falla si no existe', async () => {
    await repo.crearMateria(db, materia('a'))
    await repo.crearPresentacion(db, clase('a'))
    await repo.crearPresentacion(db, clase('a'))
    expect(await repo.borrarMateria(db, 'a')).toBe(2)
    expect(await repo.listarPresentaciones(db, {})).toEqual([])
    expect(await repo.borrarMateria(db, 'a')).toBe(0)
  })
})

describe('presentaciones', () => {
  beforeEach(async () => {
    await repo.crearMateria(db, materia('a'))
    await repo.crearMateria(db, materia('b'))
  })

  it('numera 1, 2, 3 y no reutiliza el número tras borrar', async () => {
    for (let i = 0; i < 3; i++) await repo.crearPresentacion(db, clase('a'))
    await repo.borrarPresentacion(db, 'a', 2)
    expect((await repo.crearPresentacion(db, clase('a'))).numero).toBe(4)
  })

  it('numera cada materia por separado', async () => {
    await repo.crearPresentacion(db, clase('a'))
    expect((await repo.crearPresentacion(db, clase('b'))).numero).toBe(1)
  })

  it('dos creaciones a la vez no comparten número', async () => {
    const [x, y] = await Promise.all([repo.crearPresentacion(db, clase('a')), repo.crearPresentacion(db, clase('a'))])
    expect(x.numero).not.toBe(y.numero)
  })

  it('listar solo publicadas omite borradores y no trae el html', async () => {
    await repo.crearPresentacion(db, clase('a'))
    await repo.crearPresentacion(db, clase('a', 'borrador'))
    const lista = await repo.listarPresentaciones(db, { soloPublicadas: true })
    expect(lista).toHaveLength(1)
    expect(lista[0]).not.toHaveProperty('html')
    expect(await repo.listarPresentaciones(db, { materia: 'a' })).toHaveLength(2)
  })

  it('obtenerHtmlPublicado solo entrega publicadas de su materia', async () => {
    await repo.crearPresentacion(db, clase('a'))
    await repo.crearPresentacion(db, clase('a', 'borrador'))
    expect((await repo.obtenerHtmlPublicado(db, 'a', 1))?.html).toBe(HTML)
    expect(await repo.obtenerHtmlPublicado(db, 'a', 2)).toBeNull()
    expect(await repo.obtenerHtmlPublicado(db, 'b', 1)).toBeNull()
    expect(await repo.obtenerHtmlPublicado(db, 'a', 99)).toBeNull()
  })

  it('actualizar con html renueva la fecha de actualización y sin html la conserva el contenido', async () => {
    await repo.crearPresentacion(db, clase('a'))
    const antes = (await repo.obtenerHtmlPublicado(db, 'a', 1))!.actualizado
    await new Promise(r => setTimeout(r, 15))
    await repo.actualizarPresentacion(db, 'a', 1, { html: HTML + '<!-- v2 -->' })
    const despues = await repo.obtenerHtmlPublicado(db, 'a', 1)
    expect(despues!.actualizado.getTime()).toBeGreaterThan(antes.getTime())
    await repo.actualizarPresentacion(db, 'a', 1, { titulo: 'Otro' })
    expect((await repo.obtenerHtmlPublicado(db, 'a', 1))!.html).toContain('v2')
    expect((await repo.obtenerPresentacion(db, 'a', 1))?.titulo).toBe('Otro')
    expect(await repo.actualizarPresentacion(db, 'a', 99, { titulo: 'x' })).toBeNull()
  })

  it('borrar dice si existía', async () => {
    await repo.crearPresentacion(db, clase('a'))
    expect(await repo.borrarPresentacion(db, 'a', 1)).toBe(true)
    expect(await repo.borrarPresentacion(db, 'a', 1)).toBe(false)
  })
})

describe('unidades y videos de una clase', () => {
  beforeEach(async () => {
    await repo.crearMateria(db, materia('a'))
  })

  it('una clase sin unidad ni videos los deja sin definir', async () => {
    const c = await repo.crearPresentacion(db, clase('a'))
    expect(c.unidad).toBeUndefined()
    expect(c.videos).toBeUndefined()
  })

  it('guarda la unidad y los videos al crear y los devuelve al listar', async () => {
    const videos = [{ titulo: 'Resumen', url: 'https://youtu.be/dQw4w9WgXcQ' }]
    await repo.crearPresentacion(db, { ...clase('a'), unidad: 'Unidad 1', videos })
    const [c] = await repo.listarPresentaciones(db, { materia: 'a' })
    expect(c).toMatchObject({ unidad: 'Unidad 1', videos })
  })

  it('al editar se cambian y una unidad vacía la quita', async () => {
    await repo.crearPresentacion(db, { ...clase('a'), unidad: 'Unidad 1' })
    const videos = [{ titulo: '', url: 'https://vimeo.com/123456789' }]
    expect(await repo.actualizarPresentacion(db, 'a', 1, { unidad: 'Unidad 2', videos })).toMatchObject({ unidad: 'Unidad 2', videos })
    const quitada = await repo.actualizarPresentacion(db, 'a', 1, { unidad: '', videos: [] })
    expect(quitada?.unidad).toBeUndefined()
    expect(quitada?.videos).toBeUndefined()
  })

  it('un cambio que no los menciona los conserva', async () => {
    await repo.crearPresentacion(db, { ...clase('a'), unidad: 'Unidad 1', videos: [{ titulo: 'x', url: 'https://youtu.be/dQw4w9WgXcQ' }] })
    const c = await repo.actualizarPresentacion(db, 'a', 1, { estado: 'borrador' })
    expect(c).toMatchObject({ unidad: 'Unidad 1', videos: [{ titulo: 'x' }] })
  })

  it('restaurar una copia antigua, sin estos campos, no falla', async () => {
    await repo.restaurarClase(db, { materia: 'a', numero: 1, titulo: 'Vieja', resumen: '', fecha: '2026-03-01', estado: 'publicada', html: HTML })
    expect((await repo.obtenerPresentacion(db, 'a', 1))?.unidad).toBeUndefined()
  })
})

describe('unidades de una materia', () => {
  beforeEach(async () => {
    await repo.crearMateria(db, materia('a'))
  })

  it('una materia nueva no trae unidades', async () => {
    expect((await repo.obtenerMateria(db, 'a'))?.unidades).toBeUndefined()
  })

  it('guarda la lista en orden y se puede vaciar', async () => {
    expect((await repo.actualizarMateria(db, 'a', { unidades: ['Unidad 2', 'Unidad 1'] }))?.unidades).toEqual(['Unidad 2', 'Unidad 1'])
    expect((await repo.actualizarMateria(db, 'a', { unidades: [] }))?.unidades).toBeUndefined()
  })

  it('un cambio que no las menciona las conserva', async () => {
    await repo.actualizarMateria(db, 'a', { unidades: ['Unidad 1'] })
    expect((await repo.actualizarMateria(db, 'a', { nombre: 'Otro' }))?.unidades).toEqual(['Unidad 1'])
  })

  it('renombrar cambia la lista y las clases que la usan, solo en esa materia', async () => {
    await repo.crearMateria(db, materia('b'))
    await repo.actualizarMateria(db, 'a', { unidades: ['Unidad 1', 'Unidad 2'] })
    await repo.crearPresentacion(db, { ...clase('a'), unidad: 'Unidad 1' })
    await repo.crearPresentacion(db, { ...clase('a'), unidad: 'Unidad 2' })
    await repo.crearPresentacion(db, { ...clase('b'), unidad: 'Unidad 1' })

    await repo.renombrarUnidad(db, 'a', 'Unidad 1', 'Fundamentos')

    expect((await repo.obtenerMateria(db, 'a'))?.unidades).toEqual(['Fundamentos', 'Unidad 2'])
    expect((await repo.listarPresentaciones(db, { materia: 'a' })).map(c => c.unidad)).toEqual(['Fundamentos', 'Unidad 2'])
    expect((await repo.listarPresentaciones(db, { materia: 'b' }))[0]?.unidad).toBe('Unidad 1')
  })

  it('renombrar también sirve si la unidad solo estaba en las clases', async () => {
    await repo.crearPresentacion(db, { ...clase('a'), unidad: 'Suelta' })
    await repo.renombrarUnidad(db, 'a', 'Suelta', 'Nueva')
    expect((await repo.obtenerPresentacion(db, 'a', 1))?.unidad).toBe('Nueva')
    expect((await repo.obtenerMateria(db, 'a'))?.unidades).toBeUndefined()
  })

  it('quitar saca la unidad de la lista y deja sus clases sin unidad', async () => {
    await repo.actualizarMateria(db, 'a', { unidades: ['Unidad 1', 'Unidad 2'] })
    await repo.crearPresentacion(db, { ...clase('a'), unidad: 'Unidad 1' })
    await repo.quitarUnidad(db, 'a', 'Unidad 1')
    expect((await repo.obtenerMateria(db, 'a'))?.unidades).toEqual(['Unidad 2'])
    expect((await repo.obtenerPresentacion(db, 'a', 1))?.unidad).toBeUndefined()
  })

  it('la copia de seguridad restaura la lista de unidades', async () => {
    await repo.restaurarMateria(db, materia('c', { unidades: ['Unidad 1'] }))
    expect((await repo.obtenerMateria(db, 'c'))?.unidades).toEqual(['Unidad 1'])
  })
})

describe('ponencias', () => {
  const ponencia = (slug: string, extra: Partial<repo.DatosPonencia> = {}): repo.DatosPonencia => ({
    slug, titulo: `Ponencia ${slug}`, resumen: '', estado: 'publicada', enlace: 'https://slides.com/x/' + slug, ...extra
  })

  it('crea una ponencia solo con enlace y marca que no tiene HTML', async () => {
    const p = await repo.crearPonencia(db, ponencia('vue'))
    expect(p).toMatchObject({ slug: 'vue', tieneHtml: false, enlace: 'https://slides.com/x/vue' })
    expect(p.evento).toBeUndefined()
  })

  it('crea una ponencia con HTML y marca que lo tiene, sin devolver el HTML', async () => {
    const p = await repo.crearPonencia(db, ponencia('vue', { enlace: undefined, html: HTML }))
    expect(p.tieneHtml).toBe(true)
    expect(p).not.toHaveProperty('html')
  })

  it('rechaza un identificador repetido', async () => {
    await repo.crearPonencia(db, ponencia('vue'))
    await expect(repo.crearPonencia(db, ponencia('vue'))).rejects.toBeDefined()
  })

  it('ordena por año descendente y deja al final las que no tienen año', async () => {
    await repo.crearPonencia(db, ponencia('sin-anio'))
    await repo.crearPonencia(db, ponencia('vieja', { anio: 2024 }))
    await repo.crearPonencia(db, ponencia('nueva', { anio: 2026 }))
    await repo.crearPonencia(db, ponencia('nueva-con-fecha', { anio: 2026, fecha: '2026-05-01' }))
    const lista = await repo.listarPonencias(db, {})
    expect(lista.map(p => p.slug)).toEqual(['nueva-con-fecha', 'nueva', 'vieja', 'sin-anio'])
  })

  it('el público solo ve las publicadas', async () => {
    await repo.crearPonencia(db, ponencia('a'))
    await repo.crearPonencia(db, ponencia('b', { estado: 'borrador' }))
    expect((await repo.listarPonencias(db, { soloPublicadas: true })).map(p => p.slug)).toEqual(['a'])
    expect(await repo.listarPonencias(db, {})).toHaveLength(2)
  })

  it('actualiza campos y puede quitar el enlace o el evento', async () => {
    await repo.crearPonencia(db, ponencia('a', { evento: 'Congreso' }))
    const p = await repo.actualizarPonencia(db, 'a', { titulo: 'Nuevo', evento: undefined, enlace: undefined, html: HTML })
    expect(p).toMatchObject({ titulo: 'Nuevo', tieneHtml: true })
    expect(p?.evento).toBeUndefined()
    expect(p?.enlace).toBeUndefined()
  })

  it('actualizar sin tocar el HTML lo conserva', async () => {
    await repo.crearPonencia(db, ponencia('a', { html: HTML }))
    await repo.actualizarPonencia(db, 'a', { titulo: 'Otro' })
    expect((await repo.obtenerPonenciaConHtml(db, 'a'))?.html).toBe(HTML)
  })

  it('devuelve null al actualizar o leer una que no existe', async () => {
    expect(await repo.actualizarPonencia(db, 'no', { titulo: 'x' })).toBeNull()
    expect(await repo.obtenerPonencia(db, 'no')).toBeNull()
  })

  it('entrega el HTML solo si está publicada', async () => {
    await repo.crearPonencia(db, ponencia('pub', { html: HTML }))
    await repo.crearPonencia(db, ponencia('bor', { html: HTML, estado: 'borrador' }))
    await repo.crearPonencia(db, ponencia('sin', {}))
    expect((await repo.obtenerHtmlPonenciaPublicada(db, 'pub'))?.html).toBe(HTML)
    expect(await repo.obtenerHtmlPonenciaPublicada(db, 'bor')).toBeNull()
    expect(await repo.obtenerHtmlPonenciaPublicada(db, 'sin')).toBeNull()
  })

  it('borra y avisa si no existía', async () => {
    await repo.crearPonencia(db, ponencia('a'))
    expect(await repo.borrarPonencia(db, 'a')).toBe(true)
    expect(await repo.borrarPonencia(db, 'a')).toBe(false)
  })
})

describe('adjuntos', () => {
  const archivo = (materia: string, numero: number, nombre = 'guia.pdf') => ({
    materia, numero, nombre, tipo: 'application/pdf', tamano: 3, contenido: 'YWJj'
  })

  beforeEach(async () => {
    await repo.crearMateria(db, materia('a'))
    await repo.crearPresentacion(db, clase('a')) // 1, publicada
    await repo.crearPresentacion(db, clase('a', 'borrador')) // 2, borrador
  })

  it('guarda y lista los de una clase sin traer el contenido', async () => {
    await repo.crearAdjunto(db, archivo('a', 1, 'taller.pdf'))
    await repo.crearAdjunto(db, archivo('a', 1, 'comandos.md'))
    const lista = await repo.listarAdjuntos(db, 'a', 1)
    expect(lista.map(x => x.nombre)).toEqual(['comandos.md', 'taller.pdf'])
    expect(lista[0]).not.toHaveProperty('contenido')
    expect(await repo.contarAdjuntos(db, 'a', 1)).toBe(2)
  })

  it('los materiales públicos solo incluyen clases publicadas', async () => {
    await repo.crearAdjunto(db, archivo('a', 1, 'visible.pdf'))
    await repo.crearAdjunto(db, archivo('a', 2, 'oculto.pdf'))
    expect((await repo.listarMateriales(db, 'a')).map(x => x.nombre)).toEqual(['visible.pdf'])
  })

  it('un adjunto de una clase en borrador solo lo entrega al panel', async () => {
    const oculto = await repo.crearAdjunto(db, archivo('a', 2))
    expect(await repo.obtenerAdjunto(db, oculto.id, { soloPublicado: true })).toBeNull()
    expect((await repo.obtenerAdjunto(db, oculto.id))?.contenido).toBe('YWJj')
  })

  it('se borra con su clase y también por separado', async () => {
    const uno = await repo.crearAdjunto(db, archivo('a', 1, 'uno.pdf'))
    await repo.crearAdjunto(db, archivo('a', 1, 'dos.pdf'))
    expect(await repo.borrarAdjunto(db, uno.id)).toBe(true)
    expect(await repo.borrarAdjunto(db, uno.id)).toBe(false)
    await repo.borrarPresentacion(db, 'a', 1)
    expect(await repo.listarAdjuntos(db, 'a', 1)).toEqual([])
  })
})

describe('miniaturas', () => {
  beforeEach(async () => {
    await repo.crearMateria(db, materia('a'))
    await repo.crearPresentacion(db, clase('a'))
    await repo.crearPresentacion(db, clase('a', 'borrador'))
  })

  it('se guarda, se marca en la lista y se entrega solo si la clase está publicada', async () => {
    expect((await repo.listarPresentaciones(db, {}))[0]?.tieneMiniatura).toBe(false)
    await repo.guardarMiniaturaClase(db, 'a', 1, 'AAAA')
    await repo.guardarMiniaturaClase(db, 'a', 2, 'BBBB')
    expect((await repo.listarPresentaciones(db, {}))[0]?.tieneMiniatura).toBe(true)
    expect((await repo.obtenerMiniaturaClase(db, 'a', 1))?.jpegBase64).toBe('AAAA')
    expect(await repo.obtenerMiniaturaClase(db, 'a', 2)).toBeNull()
  })

  it('subir otro HTML la invalida; cambiar solo el título no', async () => {
    await repo.guardarMiniaturaClase(db, 'a', 1, 'AAAA')
    await repo.actualizarPresentacion(db, 'a', 1, { titulo: 'Otro' })
    expect((await repo.obtenerMiniaturaClase(db, 'a', 1))?.jpegBase64).toBe('AAAA')
    await repo.actualizarPresentacion(db, 'a', 1, { html: HTML })
    expect(await repo.obtenerMiniaturaClase(db, 'a', 1)).toBeNull()
  })

  it('en ponencias también se invalida al quitar el HTML', async () => {
    await repo.crearPonencia(db, { slug: 'p', titulo: 'P', resumen: '', estado: 'publicada', html: HTML })
    await repo.guardarMiniaturaPonencia(db, 'p', 'CCCC')
    expect((await repo.obtenerMiniaturaPonencia(db, 'p'))?.jpegBase64).toBe('CCCC')
    await repo.actualizarPonencia(db, 'p', { quitarHtml: true, enlace: 'https://x.test/a' })
    expect(await repo.obtenerMiniaturaPonencia(db, 'p')).toBeNull()
  })
})
