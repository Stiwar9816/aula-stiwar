import type { ColorMateria } from '#shared/types/contenido'

/**
 * Clases por color de materia. Van escritas completas (no armadas con
 * plantillas) para que Tailwind las encuentre al compilar.
 */
export const CLASES_MATERIA: Record<ColorMateria, { fondo: string, texto: string, relleno: string }> = {
  1: { fondo: 'bg-subject-1-tint', texto: 'text-subject-1-text', relleno: 'bg-subject-1' },
  2: { fondo: 'bg-subject-2-tint', texto: 'text-subject-2-text', relleno: 'bg-subject-2' },
  3: { fondo: 'bg-subject-3-tint', texto: 'text-subject-3-text', relleno: 'bg-subject-3' },
  4: { fondo: 'bg-subject-4-tint', texto: 'text-subject-4-text', relleno: 'bg-subject-4' },
  5: { fondo: 'bg-subject-5-tint', texto: 'text-subject-5-text', relleno: 'bg-subject-5' }
}
