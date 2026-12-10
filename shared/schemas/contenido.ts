import { z } from 'zod'
import type { ColorMateria } from '../types/contenido'
import { esSlugValido } from '../utils/validacion'
import { anioDeFecha, esSlugReservado, esUrlHttps } from '../utils/ponencia'
import { MAX_VIDEOS_POR_CLASE, analizarVideo } from '../utils/video'

// Mensajes de zod en español para lo que no lleve texto propio.
z.config(z.locales.es())

export const MAX_UNIDADES_POR_MATERIA = 30

const ICONOS_MATERIA = ['codigo', 'arbol', 'chip', 'web', 'datos'] as const

function fechaReal(texto: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto)
  if (!m) return false
  const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const d = new Date(Date.UTC(anio, mes - 1, dia))
  return d.getUTCFullYear() === anio && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia
}

const texto = (max: number) => z.string().trim().min(1, 'Este campo es obligatorio.').max(max, `Máximo ${max} caracteres.`)

export const esquemaMateria = z.object({
  slug: z.string().refine(esSlugValido, 'El identificador solo admite minúsculas, números y guiones.').refine(s => !esSlugReservado(s), 'Ese identificador está reservado. Elige otro.'),
  nombre: texto(80),
  etiqueta: z.string().trim().max(40).optional(),
  descripcion: z.string().trim().max(200),
  icono: z.enum(ICONOS_MATERIA, 'Elige un icono de la lista.'),
  color: z.number('Elige un color.').int('Elige un color.').min(1, 'Elige un color.').max(5, 'Elige un color.') as unknown as z.ZodType<ColorMateria>,
  unidades: z.array(texto(80)).max(MAX_UNIDADES_POR_MATERIA, `Una materia admite hasta ${MAX_UNIDADES_POR_MATERIA} unidades.`)
    .refine(l => new Set(l.map(u => u.toLowerCase())).size === l.length, 'Hay dos unidades con el mismo nombre.').optional()
})

// Los formularios mandan «» para lo que se dejó vacío: aquí significa «sin dato».
const vacio = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v)
const opcional = <T extends z.ZodType>(esquema: T) => z.preprocess(vacio, esquema.optional())

const esquemaVideo = z.object({
  titulo: z.string().trim().max(120, 'Máximo 120 caracteres.').default(''),
  url: z.string().trim().max(500).refine(u => analizarVideo(u) !== null, 'El enlace del video debe empezar con https://')
})

// El formulario manda los videos como texto JSON.
const leerJson = (v: unknown) => {
  if (typeof v !== 'string') return v
  try {
    return JSON.parse(v)
  } catch {
    return v
  }
}

export const esquemaPresentacionEditable = z.object({
  titulo: texto(120),
  resumen: z.string().trim().max(280),
  fecha: z.string().refine(fechaReal, 'La fecha no existe.'),
  estado: z.enum(['publicada', 'borrador'], 'El estado debe ser publicada o borrador.'),
  /** Vacía significa «sin unidad». */
  unidad: z.string().trim().max(80, 'Máximo 80 caracteres.').optional(),
  videos: z.preprocess(leerJson, z.array(esquemaVideo).max(MAX_VIDEOS_POR_CLASE, `Cada clase admite hasta ${MAX_VIDEOS_POR_CLASE} videos.`)).optional()
})

export const esquemaPonencia = z.object({
  titulo: texto(120),
  resumen: z.string().trim().max(280).default(''),
  evento: opcional(z.string().trim().max(120)),
  lugar: opcional(z.string().trim().max(120)),
  anio: opcional(z.coerce.number('El año debe ser un número.').int('El año debe ser un número entero.').min(1990, 'El año no es válido.').max(2100, 'El año no es válido.')),
  fecha: opcional(z.string().refine(fechaReal, 'La fecha no existe.')),
  enlace: opcional(z.string().trim().max(500).refine(esUrlHttps, 'El enlace debe empezar con https://')),
  portada: opcional(z.string().trim().max(500).refine(esUrlHttps, 'La imagen de portada debe ser un enlace https://')),
  estado: z.enum(['publicada', 'borrador'], 'El estado debe ser publicada o borrador.')
}).transform(d => ({ ...d, anio: d.anio ?? (d.fecha ? anioDeFecha(d.fecha) : undefined) }))

export type MateriaEntrada = z.infer<typeof esquemaMateria>
export type PresentacionEditable = z.infer<typeof esquemaPresentacionEditable>
export type PonenciaEditable = z.infer<typeof esquemaPonencia>
