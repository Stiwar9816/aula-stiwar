export const MAX_VIDEOS_POR_CLASE = 8

export type ProveedorVideo = 'youtube' | 'vimeo' | 'drive' | 'enlace'

export interface VideoAnalizado {
  proveedor: ProveedorVideo
  /** Dirección para incrustar el reproductor. Sin ella, el video se muestra como un enlace. */
  embed?: string
  /** Imagen de portada, si el proveedor la ofrece sin pedir permisos. */
  miniatura?: string
}

const ID_YOUTUBE = /^[\w-]{11}$/
const ID_DRIVE = /^[\w-]{10,}$/

const esHost = (host: string, base: string) => host === base || host.endsWith(`.${base}`)

function deYoutube(u: URL): string | null {
  const host = u.hostname.toLowerCase()
  let id: string | null = null
  if (host === 'youtu.be') id = u.pathname.split('/')[1] ?? null
  else if (esHost(host, 'youtube.com') || esHost(host, 'youtube-nocookie.com')) {
    const [, tipo, resto] = u.pathname.split('/')
    if (u.pathname === '/watch') id = u.searchParams.get('v')
    else if (tipo === 'shorts' || tipo === 'embed' || tipo === 'live') id = resto ?? null
  }
  return id && ID_YOUTUBE.test(id) ? id : null
}

/**
 * Dice de qué proveedor es un enlace de video y, si se puede, cómo incrustarlo.
 * Devuelve null si no es una dirección https válida. Solo se incrusta lo que se reconoce con seguridad;
 * todo lo demás (NotebookLM, un .mp4 suelto…) queda como enlace.
 */
export function analizarVideo(url: string): VideoAnalizado | null {
  let u: URL
  try {
    u = new URL(url.trim())
  } catch {
    return null
  }
  if (u.protocol !== 'https:') return null
  const host = u.hostname.toLowerCase()

  const youtube = deYoutube(u)
  if (youtube) {
    return {
      proveedor: 'youtube',
      embed: `https://www.youtube-nocookie.com/embed/${youtube}`,
      miniatura: `https://i.ytimg.com/vi/${youtube}/hqdefault.jpg`
    }
  }

  if (host === 'vimeo.com' || host === 'www.vimeo.com') {
    const [, id, codigo] = u.pathname.split('/')
    if (id && /^\d+$/.test(id)) {
      const h = codigo && /^[\da-f]+$/i.test(codigo) ? `?h=${codigo}` : ''
      return { proveedor: 'vimeo', embed: `https://player.vimeo.com/video/${id}${h}` }
    }
  }

  if (host === 'drive.google.com') {
    const m = /^\/file\/d\/([^/]+)/.exec(u.pathname)
    if (m && ID_DRIVE.test(m[1]!)) return { proveedor: 'drive', embed: `https://drive.google.com/file/d/${m[1]}/preview` }
  }

  return { proveedor: 'enlace' }
}
