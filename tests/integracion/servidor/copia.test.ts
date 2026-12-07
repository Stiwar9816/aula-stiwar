import { beforeEach, describe, expect, it } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { strFromU8, unzipSync } from 'fflate'
import { esquema } from '../../../server/db/esquema'
import { crearCopia, restaurarCopia } from '../../../server/utils/copia'
import * as repo from '../../../server/utils/repositorio'

const HTML = '<!DOCTYPE html><html><body>hola ñandú</body></html>'

async function nuevaDb(): Promise<repo.Db> {
  const d = drizzle(new PGlite(), { schema: esquema })
  await migrate(d, { migrationsFolder: './server/db/migraciones' })
  return d as unknown as repo.Db
}
async function juntar(flujo: ReadableStream<Uint8Array>): Promise<Uint8Array> {
  const trozos: Uint8Array[] = []
  const lector = flujo.getReader()
  for (;;) {
    const { done, value } = await lector.read()
    if (done) break
    trozos.push(value)
  }
  const todo = new Uint8Array(trozos.reduce((s, t) => s + t.length, 0))
  let p = 0
  for (const t of trozos) {
    todo.set(t, p)
    p += t.length
  }
  return todo
}

let origen: repo.Db
beforeEach(async () => {
  origen = await nuevaDb()
  await repo.crearMateria(origen, { slug: 'algoritmos', nombre: 'Algoritmos II', etiqueta: 'Electiva', descripcion: 'd', icono: 'codigo', color: 2, orden: 0 })
  await repo.crearPresentacion(origen, { materia: 'algoritmos', titulo: 'Recursión', resumen: 'r', fecha: '2026-03-01', estado: 'publicada', html: HTML })
  await repo.crearPresentacion(origen, { materia: 'algoritmos', titulo: 'Borrador', resumen: '', fecha: '2026-03-08', estado: 'borrador', html: HTML })
  await repo.crearPonencia(origen, { slug: 'vue', titulo: 'Vue.js', resumen: 'x', estado: 'publicada', enlace: 'https://slides.com/a/vue' })
  await repo.crearPonencia(origen, { slug: 'con-html', titulo: 'Con HTML', resumen: '', estado: 'borrador', html: HTML, anio: 2026 })
  await repo.crearAdjunto(origen, { materia: 'algoritmos', numero: 1, nombre: 'taller 1.pdf', tipo: 'application/pdf', tamano: 3, contenido: Buffer.from('abc').toString('base64') })
})

describe('copia de seguridad', () => {
  it('el ZIP trae los datos, cada HTML y cada archivo adjunto', async () => {
    const zip = unzipSync(await juntar(crearCopia(origen)))
    const nombres = Object.keys(zip).sort()
    expect(nombres).toContain('datos.json')
    expect(nombres).toContain('LEEME.txt')
    expect(nombres).toContain('clases/algoritmos/01.html')
    expect(nombres).toContain('clases/algoritmos/02.html')
    expect(nombres).toContain('ponencias/con-html.html')
    expect(nombres.some(n => n.startsWith('adjuntos/') && n.endsWith('/taller 1.pdf'))).toBe(true)
    expect(strFromU8(zip['clases/algoritmos/01.html']!)).toBe(HTML)
    expect(JSON.parse(strFromU8(zip['datos.json']!)).clases).toHaveLength(2)
  })

  it('restaurar en una base vacía deja todo igual, borradores incluidos', async () => {
    const destino = await nuevaDb()
    const r = await restaurarCopia(destino, await juntar(crearCopia(origen)))
    expect(r).toEqual({ materias: 1, clases: 2, ponencias: 2, adjuntos: 1 })

    expect(await repo.listarPresentaciones(destino, {})).toEqual(await repo.listarPresentaciones(origen, {}))
    expect((await repo.obtenerClaseConHtml(destino, 'algoritmos', 1))?.html).toBe(HTML)
    expect(await repo.listarPonencias(destino, {})).toEqual(await repo.listarPonencias(origen, {}))
    expect((await repo.obtenerPonenciaConHtml(destino, 'con-html'))?.html).toBe(HTML)
    const [a] = await repo.listarAdjuntosDeTodas(destino)
    expect(Buffer.from((await repo.obtenerAdjunto(destino, a!.id))!.contenido, 'base64').toString()).toBe('abc')
    expect((await repo.listarMaterias(destino))[0]).toMatchObject({ slug: 'algoritmos', etiqueta: 'Electiva', color: 2 })
  })

  it('restaurar encima actualiza lo que cambió y no borra lo que no está en la copia', async () => {
    const zip = await juntar(crearCopia(origen))
    await repo.actualizarPresentacion(origen, 'algoritmos', 1, { titulo: 'Cambiado después' })
    await repo.crearPonencia(origen, { slug: 'nueva', titulo: 'Posterior', resumen: '', estado: 'borrador', enlace: 'https://x.test/a' })
    await restaurarCopia(origen, zip)
    expect((await repo.obtenerPresentacion(origen, 'algoritmos', 1))?.titulo).toBe('Recursión')
    expect(await repo.obtenerPonencia(origen, 'nueva')).not.toBeNull()
  })

  it('rechaza un ZIP que no es una copia y uno al que le falta un archivo', async () => {
    const { zipSync, strToU8 } = await import('fflate')
    await expect(restaurarCopia(await nuevaDb(), zipSync({ 'otro.txt': strToU8('x') }))).rejects.toThrow(/falta datos.json/)

    const completo = unzipSync(await juntar(crearCopia(origen)))
    delete completo['clases/algoritmos/01.html']
    const destino = await nuevaDb()
    await expect(restaurarCopia(destino, zipSync(completo))).rejects.toThrow(/falta «clases\/algoritmos\/01.html»/)
    expect(await repo.listarMaterias(destino)).toEqual([])
  })
})
