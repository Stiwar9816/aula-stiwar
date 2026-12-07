export type ClaveIconoMateria = 'codigo' | 'arbol' | 'chip' | 'web' | 'datos'
export type ColorMateria = 1 | 2 | 3 | 4 | 5
export type EstadoPresentacion = 'publicada' | 'borrador'

export interface Materia {
  slug: string
  nombre: string
  /** Texto corto sobre el nombre, p. ej. «Electiva II». */
  etiqueta?: string
  descripcion: string
  icono: ClaveIconoMateria
  color: ColorMateria
  orden: number
}

export interface Presentacion {
  materia: string
  numero: number
  titulo: string
  resumen: string
  /** Fecha de la clase, formato AAAA-MM-DD. */
  fecha: string
  estado: EstadoPresentacion
}
