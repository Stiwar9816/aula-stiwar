/** Utilidades del panel: salir, mostrar errores del servidor y llevar al login si la sesión venció. */
export function useAdminApi() {
  const toast = useToast()
  const { clear } = useUserSession()

  function mensajeDe(e: unknown): string {
    const x = e as { data?: { message?: string, statusMessage?: string }, statusMessage?: string }
    return x.data?.message ?? x.data?.statusMessage ?? x.statusMessage ?? 'Algo salió mal. Intenta de nuevo.'
  }

  async function irAlLogin() {
    await clear()
    await navigateTo('/admin/login')
  }

  /** Sesión vencida: al login. Cualquier otro error: aviso con el mensaje del servidor. */
  async function manejarError(e: unknown) {
    if ((e as { statusCode?: number }).statusCode === 401) return irAlLogin()
    toast.add({ title: 'No se pudo completar', description: mensajeDe(e), color: 'error', icon: ICONOS.error })
  }

  async function cerrarSesion() {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      await irAlLogin()
    }
  }

  function avisar(titulo: string) {
    toast.add({ title: titulo, color: 'success', icon: ICONOS.exito })
  }

  return { manejarError, cerrarSesion, avisar, mensajeDe }
}

/** useFetch para /api/admin: si responde 401 lleva al login. */
export async function useAdminFetch<T>(url: string | (() => string)) {
  const resultado = await useFetch<T>(url)
  watchEffect(() => {
    if (resultado.error.value?.statusCode === 401) void navigateTo('/admin/login')
  })
  return resultado
}
