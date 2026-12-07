import { z } from 'zod'
import type { ColorMateria } from '../types/contenido'
import { esSlugValido } from '../utils/validacion'
import { anioDeFecha, esSlugReservado, esUrlHttps } from '../utils/ponencia'

// Mensajes de zod en español para lo que no lleve texto propio.
z.config(z.locales.es())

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
  color: z.number('Elige un color.').int('Elige un color.').min(1, 'Elige un color.').max(5, 'Elige un color.') as unknown as z.ZodType<ColorMateria>
})

export const esquemaPresentacionEditable = z.object({
  titulo: texto(120),
  resumen: z.string().trim().max(280),
  fecha: z.string().refine(fechaReal, 'La fecha no existe.'),
  estado: z.enum(['publicada', 'borrador'], 'El estado debe ser publicada o borrador.')
})

// Los formularios mandan «» para lo que se dejó vacío: aquí significa «sin dato».
const vacio = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v)
const opcional = <T extends z.ZodType>(esquema: T) => z.preprocess(vacio, esquema.optional())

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
