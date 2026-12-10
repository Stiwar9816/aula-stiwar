interface ConUnidad {
  numero: number
  fecha: string
  unidad?: string
}

export interface GrupoUnidad<T> {
  nombre: string
  clases: T[]
}

/**
 * Reparte las clases de una materia por unidad. Las unidades salen en el orden declarado en la materia (y las demás, en el de su primera clase),
 * las clases sin unidad quedan aparte y `abierta` es la unidad de la clase más reciente (la que conviene mostrar desplegada).
 */
export function agruparPorUnidad<T extends ConUnidad>(clases: T[], orden: string[] = []): { sueltas: T[], unidades: Array<GrupoUnidad<T>>, abierta?: string } {
  const sueltas: T[] = []
  const grupos = new Map<string, T[]>()
  let reciente: T | undefined

  for (const clase of clases) {
    const nombre = clase.unidad?.trim()
    if (!nombre) {
      sueltas.push(clase)
      continue
    }
    grupos.set(nombre, [...(grupos.get(nombre) ?? []), clase])
    if (!reciente || clase.fecha > reciente.fecha || (clase.fecha === reciente.fecha && clase.numero > reciente.numero)) reciente = clase
  }

  // Primero las unidades declaradas en la materia, en su orden; después las que solo existen en las clases.
  const declaradas = orden.filter(n => grupos.has(n))
  const resto = [...grupos.keys()].filter(n => !declaradas.includes(n))

  return {
    sueltas,
    unidades: [...declaradas, ...resto].map(nombre => ({ nombre, clases: grupos.get(nombre)! })),
    abierta: reciente?.unidad?.trim()
  }
}
