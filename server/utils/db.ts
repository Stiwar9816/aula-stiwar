import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'
import { esquema } from '../db/esquema'
import type { Db } from './repositorio'

let cliente: Db | undefined
let iniciando: Promise<Db> | undefined

async function crearCliente(): Promise<Db> {
  const url = process.env.DATABASE_URL
  if (url) return drizzleNeon(neon(url), { schema: esquema }) as unknown as Db

  if (!import.meta.dev) {
    throw new Error('Falta DATABASE_URL: sin ella el sitio no puede leer ni guardar nada.')
  }
  // Solo en desarrollo: Postgres local en un archivo, con las migraciones aplicadas.
  const { PGlite } = await import('@electric-sql/pglite')
  const { drizzle } = await import('drizzle-orm/pglite')
  const { migrate } = await import('drizzle-orm/pglite/migrator')
  const db = drizzle(new PGlite('./.data/pglite'), { schema: esquema })
  await migrate(db, { migrationsFolder: './server/db/migraciones' })
  return db as unknown as Db
}

/** El cliente de base de datos: Neon si hay DATABASE_URL; PGlite local en desarrollo si no. */
export async function useDb(): Promise<Db> {
  if (cliente) return cliente
  iniciando ??= crearCliente().then(db => (cliente = db))
  return iniciando
}
