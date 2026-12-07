// Todo lo que cuelga de /api/admin exige sesión; sin ella responde 401.
export default defineEventHandler(async (event) => {
  if (event.path.startsWith('/api/admin')) await requireUserSession(event)
})
