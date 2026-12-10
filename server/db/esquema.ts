import { date, foreignKey, integer, jsonb, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import type { Video } from '../../shared/types/contenido'

export const materias = pgTable('materias', {
  slug: text('slug').primaryKey(),
  nombre: text('nombre').notNull(),
  etiqueta: text('etiqueta'),
  descripcion: text('descripcion').notNull().default(''),
  icono: text('icono').notNull(),
  color: integer('color').notNull(),
  orden: integer('orden').notNull().default(0),
  unidades: jsonb('unidades').$type<string[]>().notNull().default([])
})

export const presentaciones = pgTable('presentaciones', {
  materia: text('materia').notNull().references(() => materias.slug, { onDelete: 'cascade' }),
  numero: integer('numero').notNull(),
  titulo: text('titulo').notNull(),
  resumen: text('resumen').notNull().default(''),
  fecha: date('fecha', { mode: 'string' }).notNull(),
  estado: text('estado').notNull().default('borrador'),
  html: text('html').notNull(),
  /** JPEG en base64 generado desde la propia presentación; sirve de miniatura y de imagen al compartir el enlace. */
  miniatura: text('miniatura'),
  unidad: text('unidad'),
  videos: jsonb('videos').$type<Video[]>().notNull().default([]),
  actualizadoEn: timestamp('actualizado_en', { withTimezone: true }).notNull().defaultNow()
}, t => [primaryKey({ columns: [t.materia, t.numero] })])

/** Talleres, guías y cualquier otro archivo que acompaña una clase. El contenido va en base64. */
export const adjuntos = pgTable('adjuntos', {
  id: uuid('id').primaryKey().defaultRandom(),
  materia: text('materia').notNull(),
  numero: integer('numero').notNull(),
  nombre: text('nombre').notNull(),
  tipo: text('tipo').notNull().default('application/octet-stream'),
  tamano: integer('tamano').notNull(),
  contenido: text('contenido').notNull(),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow()
}, t => [foreignKey({ columns: [t.materia, t.numero], foreignColumns: [presentaciones.materia, presentaciones.numero] }).onDelete('cascade')])

export const ponencias = pgTable('ponencias', {
  slug: text('slug').primaryKey(),
  titulo: text('titulo').notNull(),
  resumen: text('resumen').notNull().default(''),
  evento: text('evento'),
  lugar: text('lugar'),
  anio: integer('anio'),
  fecha: date('fecha', { mode: 'string' }),
  enlace: text('enlace'),
  portada: text('portada'),
  html: text('html'),
  miniatura: text('miniatura'),
  estado: text('estado').notNull().default('borrador'),
  actualizadoEn: timestamp('actualizado_en', { withTimezone: true }).notNull().defaultNow()
})

export const esquema = { materias, presentaciones, adjuntos, ponencias }
