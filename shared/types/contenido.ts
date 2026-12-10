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
  /** Unidades de la materia, en el orden en que se muestran. Las clases se asignan a una de ellas. */
  unidades?: string[]
}

/** Un video de una clase: el enlace se pega en el panel (YouTube, Vimeo, Drive u otro). */
export interface Video {
  titulo: string
  url: string
}

export interface Presentacion {
  materia: string
  numero: number
  titulo: string
  resumen: string
  /** Fecha de la clase, formato AAAA-MM-DD. */
  fecha: string
  estado: EstadoPresentacion
  /** Hay una miniatura guardada (se sirve en /m/<materia>/<numero>.jpg). */
  tieneMiniatura?: boolean
  /** Unidad de la materia a la que pertenece. Sin ella, la clase se muestra suelta. */
  unidad?: string
  videos?: Video[]
}

/** Un archivo que acompaña una clase: taller, guía de comandos, plantilla… */
export interface Adjunto {
  id: string
  materia: string
  numero: number
  nombre: string
  tipo: string
  /** Bytes del archivo original. */
  tamano: number
  creadoEn: string
}

/** Una materia con cuántas clases tiene publicadas y en borrador (solo se usa en el panel). */
export type MateriaConCuentas = Materia & { publicadas: number, borradores: number }

/** Una ponencia: su presentación vive en un enlace externo, en un HTML propio o en ambos. */
export interface Ponencia {
  slug: string
  titulo: string
  resumen: string
  evento?: string
  lugar?: string
  anio?: number
  /** Fecha exacta, AAAA-MM-DD, si se conoce. */
  fecha?: string
  enlace?: string
  /** Imagen de portada (https) para la miniatura cuando no hay HTML propio. */
  portada?: string
  tieneHtml: boolean
  tieneMiniatura?: boolean
  estado: EstadoPresentacion
}
