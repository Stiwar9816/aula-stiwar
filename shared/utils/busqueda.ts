export type TipoResultado = 'clase' | 'materia' | 'ponencia' | 'material'

export interface EntradaBusqueda {
  tipo: TipoResultado
  titulo: string
  /** Segunda línea: la materia, el evento, la clase… */
  detalle: string
  /** Texto extra donde también se busca (resumen, descripción). */
  texto?: string
  href: string
  /** Se abre en otra pestaña (enlaces fuera del sitio). */
  externa?: boolean
}

export type ResultadoBusqueda = Omit<EntradaBusqueda, 'texto'>

/** Minúsculas y sin tildes, para que «recursion» encuentre «Recursión». */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()
}

const ORDEN_TIPO: Record<TipoResultado, number> = { clase: 0, materia: 1, ponencia: 2, material: 3 }

/**
 * Busca todas las palabras de la consulta (en cualquier orden) en título, detalle y texto.
 * Pesa más lo que aparece en el título y, sobre todo, al comienzo de una palabra.
 */
export function buscar(indice: EntradaBusqueda[], consulta: string, limite = 24): ResultadoBusqueda[] {
  const palabras = normalizar(consulta).split(' ').filter(Boolean)
  if (!palabras.length) return []

  const puntuados: Array<{ e: EntradaBusqueda, puntos: number, i: number }> = []
  indice.forEach((e, i) => {
    const titulo = normalizar(e.titulo)
    const resto = normalizar(`${e.detalle} ${e.texto ?? ''}`)
    let puntos = 0
    for (const p of palabras) {
      if (titulo.startsWith(p)) puntos += 6
      else if (titulo.includes(` ${p}`)) puntos += 5
      else if (titulo.includes(p)) puntos += 3
      else if (resto.includes(p)) puntos += 1
      else return
    }
    puntuados.push({ e, puntos, i })
  })

  return puntuados
    .sort((a, b) => b.puntos - a.puntos || ORDEN_TIPO[a.e.tipo] - ORDEN_TIPO[b.e.tipo] || a.i - b.i)
    .slice(0, limite)
    .map(({ e: { texto: _texto, ...resultado } }) => resultado)
}
