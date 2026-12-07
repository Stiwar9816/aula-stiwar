// Lista pública: solo las ponencias publicadas, sin el HTML.
export default defineEventHandler(async () => listarPonencias(await useDb(), { soloPublicadas: true }))
