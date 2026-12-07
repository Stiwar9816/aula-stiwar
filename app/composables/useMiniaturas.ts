const ANCHO = 1280
const ALTO = 720
const SALIDA_ANCHO = 960
const ESPERA_MAXIMA_MS = 12_000

/** Se inyecta dentro de la presentación: la dibuja en un lienzo y manda el JPEG al panel. */
function guion(token: string): string {
  return `<script src="/vendor/html-to-image.js"></script><script>
(function () {
  var avisar = function (d) { try { parent.postMessage(d, '*') } catch (e) {} }
  var listo = function () {
    setTimeout(function () {
      try {
        window.htmlToImage.toCanvas(document.documentElement, {
          width: ${ANCHO}, height: ${ALTO}, canvasWidth: ${SALIDA_ANCHO}, canvasHeight: ${SALIDA_ANCHO * ALTO / ANCHO},
          pixelRatio: 1, backgroundColor: '#ffffff', imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
        }).then(function (c) {
          avisar({ aula: 'miniatura', token: '${token}', jpeg: c.toDataURL('image/jpeg', 0.8) })
        }).catch(function (e) {
          avisar({ aula: 'miniatura', token: '${token}', error: String((e && e.message) || e) })
        })
      } catch (e) { avisar({ aula: 'miniatura', token: '${token}', error: String((e && e.message) || e) }) }
    }, 1200)
  }
  if (document.readyState === 'complete') listo(); else window.addEventListener('load', listo)
})()
</script>`
}

function conGuion(html: string, token: string): string {
  const g = guion(token)
  return /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${g}</body>`) : html + g
}

/**
 * Miniaturas de las presentaciones. La presentación se carga en un marco aislado (sin acceso al panel),
 * se dibuja allí mismo y solo regresa una imagen. Si algo falla, devuelve null y no estorba al guardar.
 */
export function useMiniaturas() {
  const { mensajeDe } = useAdminApi()

  /** JPEG en base64 de la primera diapositiva, o null si no se pudo dibujar. */
  function generar(html: string): Promise<string | null> {
    return new Promise((resolver) => {
      const token = crypto.randomUUID()
      const marco = document.createElement('iframe')
      marco.setAttribute('sandbox', 'allow-scripts')
      marco.setAttribute('aria-hidden', 'true')
      marco.tabIndex = -1
      Object.assign(marco.style, { position: 'fixed', left: '-10000px', top: '0', width: `${ANCHO}px`, height: `${ALTO}px`, border: '0', opacity: '0', pointerEvents: 'none' })

      const terminar = (resultado: string | null) => {
        window.removeEventListener('message', alMensaje)
        clearTimeout(limite)
        marco.remove()
        resolver(resultado)
      }
      function alMensaje(e: MessageEvent) {
        const d = e.data as { aula?: string, token?: string, jpeg?: string, error?: string } | null
        if (e.source !== marco.contentWindow || d?.aula !== 'miniatura' || d.token !== token) return
        if (d.error) console.warn('No se pudo dibujar la miniatura:', d.error)
        terminar(d.jpeg ? d.jpeg.replace(/^data:image\/jpeg;base64,/, '') : null)
      }
      const limite = setTimeout(() => terminar(null), ESPERA_MAXIMA_MS)
      window.addEventListener('message', alMensaje)
      marco.srcdoc = conGuion(html, token)
      document.body.appendChild(marco)
    })
  }

  /** Genera y guarda la miniatura de una clase. Devuelve si quedó guardada. */
  async function guardarClase(materia: string, numero: number, html: string): Promise<boolean> {
    const jpeg = await generar(html)
    if (!jpeg) return false
    try {
      await $fetch(`/api/admin/clases/${materia}/${numero}/miniatura`, { method: 'PUT', body: { imagen: jpeg } })
      return true
    } catch (e) {
      console.warn('No se pudo guardar la miniatura:', mensajeDe(e))
      return false
    }
  }

  async function guardarPonencia(slug: string, html: string): Promise<boolean> {
    const jpeg = await generar(html)
    if (!jpeg) return false
    try {
      await $fetch(`/api/admin/ponencias/${slug}/miniatura`, { method: 'PUT', body: { imagen: jpeg } })
      return true
    } catch (e) {
      console.warn('No se pudo guardar la miniatura:', mensajeDe(e))
      return false
    }
  }

  return { generar, guardarClase, guardarPonencia }
}
