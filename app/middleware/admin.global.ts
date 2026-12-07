// Las páginas de /admin piden sesión; sin ella llevan al login. El propio login queda libre.
export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useUserSession()
  if (to.path === '/admin/login') return loggedIn.value ? navigateTo('/admin') : undefined
  if (to.path.startsWith('/admin') && !loggedIn.value) return navigateTo('/admin/login')
})
