import type { ClaseGuardada } from '#shared/utils/portada'

const CLAVE = 'aula-stiwar:ultima'

/**
 * Recuerda, en este navegador, la última clase que el estudiante abrió.
 * Solo guarda { materia, numero }. Si el navegador no deja guardar, no pasa nada.
 */
export function useUltimaClase() {
  const guardada = useState<ClaseGuardada | null>('ultima-clase', () => null)
  const lista = useState('ultima-clase-lista', () => false)

  // Se lee después de montar: en el servidor y en la primera pasada del cliente
  // el valor es null, así que no hay desajuste de hidratación.
  onMounted(() => {
    if (lista.value) return
    try {
      guardada.value = leerClaseGuardada(localStorage.getItem(CLAVE))
    } catch {
      guardada.value = null
    }
    lista.value = true
  })

  function guardar(clase: ClaseGuardada) {
    guardada.value = { materia: clase.materia, numero: clase.numero }
    try {
      localStorage.setItem(CLAVE, JSON.stringify(guardada.value))
    } catch {
      // Sin almacenamiento (modo privado, cuota llena): se sigue sin recordar.
    }
  }

  function olvidar() {
    guardada.value = null
    try {
      localStorage.removeItem(CLAVE)
    } catch {
      // Igual que arriba.
    }
  }

  return { guardada: readonly(guardada), lista: readonly(lista), guardar, olvidar }
}
