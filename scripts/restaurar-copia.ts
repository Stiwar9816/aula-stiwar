// Restaura una copia de seguridad (ZIP) en la base de datos de DATABASE_URL.
// Uso: pnpm db:restaurar ruta/a/la-copia.zip
import { readFileSync } from 'node:fs'
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import { esquema } from '../server/db/esquema'
import { restaurarCopia } from '../server/utils/copia'
import type { Db } from '../server/utils/repositorio'

const archivo = process.argv[2]
if (!archivo) {
  console.error('Falta el archivo. Uso: pnpm db:restaurar ruta/a/la-copia.zip')
  process.exit(1)
}
if (!process.env.DATABASE_URL) {
  console.error('Falta DATABASE_URL en el archivo .env.')
  process.exit(1)
}

try {
  const db = drizzle(neon(process.env.DATABASE_URL), { schema: esquema }) as unknown as Db
  const r = await restaurarCopia(db, new Uint8Array(readFileSync(archivo)))
  console.log(`Listo: ${r.materias} materias, ${r.clases} clases, ${r.ponencias} ponencias y ${r.adjuntos} archivos restaurados.`)
  console.log('Las miniaturas no van en la copia: genera las que falten desde Mantenimiento en el panel.')
} catch (e) {
  console.error(`No se pudo restaurar: ${(e as Error).message}`)
  process.exit(1)
}
