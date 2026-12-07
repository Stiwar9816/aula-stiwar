const ANCHO = 1280
const ALTO = 720
const SALIDA_ANCHO = 960
const ESPERA_MAXIMA_MS = 25_000

/** Se inyecta dentro de la presentación: la dibuja en un lienzo y manda el JPEG al panel. Si un intento falla, prueba uno más simple. */
function guion(token: string): string {
  return `<script src="/vendor/html-to-image.js"></script><script>
(function () {
  var avisar = function (d) { try { parent.postMessage(d, '*') } catch (e) {} }
  var texto = function (e) {
    if (e && e.message) return String(e.message)
    if (e && e.type === 'error') return 'el navegador no pudo convertir la página en imagen (probablemente por una imagen o fuente de otro sitio)'
    return String(e)
  }
  var base = { width: ${ANCHO}, height: ${ALTO}, canvasWidth: ${SALIDA_ANCHO}, canvasHeight: ${SALIDA_ANCHO * ALTO / ANCHO}, pixelRatio: 1, backgroundColor: '#ffffff', imagePlaceholder: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7' }
  var sinExternos = function (n) {
    var t = n.nodeName
    if (t === 'IFRAME' || t === 'VIDEO' || t === 'SCRIPT' || t === 'CANVAS') return false
    return !(t === 'IMG' && /^https?:/i.test(n.src || ''))
  }
  var intentos = [
    ['completo', {}],
    ['sin fuentes web', { skipFonts: true }],
    ['sin imágenes ni fuentes de otros sitios', { skipFonts: true, filter: sinExternos }]
  ]
  var fallos = []
  var probar = function (i) {
    if (i >= intentos.length) return avisar({ aula: 'miniatura', token: '${token}', error: fallos.join(' · ') })
    var o = {}
    for (var k in base) o[k] = base[k]
    for (var k2 in intentos[i][1]) o[k2] = intentos[i][1][k2]
    window.htmlToImage.toCanvas(document.documentElement, o).then(function (c) {
      var jpeg = c.toDataURL('image/jpeg', 0.8)
      avisar({ aula: 'miniatura', token: '${token}', jpeg: jpeg })
    }).catch(function (e) {
      fallos.push(intentos[i][0] + ': ' + texto(e))
      probar(i + 1)
    })
  }
  var listo = function () {
    setTimeout(function () {
      if (!window.htmlToImage) return avisar({ aula: 'miniatura', token: '${token}', error: 'no se cargó la herramienta que dibuja la miniatura' })
      try { probar(0) } catch (e) { avisar({ aula: 'miniatura', token: '${token}', error: texto(e) }) }
    }, 1200)
  }
  // Si la presentación espera recursos externos que nunca llegan, no se queda esperando para siempre.
  var arrancado = false
  var arrancar = function () { if (!arrancado) { arrancado = true; listo() } }
  if (document.readyState === 'complete') arrancar()
  else { window.addEventListener('load', arrancar); setTimeout(arrancar, 5000) }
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

  /** JPEG en base64 de la primera diapositiva, o el motivo exacto por el que no se pudo dibujar. */
  function generar(html: string): Promise<{ jpeg: string | null, motivo: string }> {
    return new Promise((resolver) => {
      const token = crypto.randomUUID()
      const marco = document.createElement('iframe')
      marco.setAttribute('sandbox', 'allow-scripts')
      marco.setAttribute('aria-hidden', 'true')
      marco.tabIndex = -1
      // Va dentro de la pantalla, pero invisible y por debajo de todo. Fuera de la pantalla el navegador congela
      // los marcos aislados y la presentación nunca llega a dibujarse.
      Object.assign(marco.style, { position: 'fixed', left: '0', top: '0', zIndex: '-1', width: `${ANCHO}px`, height: `${ALTO}px`, border: '0', opacity: '0', pointerEvents: 'none' })

      const terminar = (resultado: { jpeg: string | null, motivo: string }) => {
        window.removeEventListener('message', alMensaje)
        clearTimeout(limite)
        marco.remove()
        resolver(resultado)
      }
      function alMensaje(e: MessageEvent) {
        const d = e.data as { aula?: string, token?: string, jpeg?: string, error?: string } | null
        if (e.source !== marco.contentWindow || d?.aula !== 'miniatura' || d.token !== token) return
        if (d.error) console.warn('No se pudo dibujar la miniatura:', d.error)
        terminar({ jpeg: d.jpeg ? d.jpeg.replace(/^data:image\/jpeg;base64,/, '') : null, motivo: d.error ?? '' })
      }
      const limite = setTimeout(() => terminar({ jpeg: null, motivo: `la presentación no terminó de cargar en ${ESPERA_MAXIMA_MS / 1000} segundos (revisa recursos externos como fuentes, imágenes o scripts de internet)` }), ESPERA_MAXIMA_MS)
      window.addEventListener('message', alMensaje)
      marco.srcdoc = conGuion(html, token)
      document.body.appendChild(marco)
    })
  }

  /** Portada de respaldo con el título, para cuando la presentación no se deja dibujar. */
  function portadaConTitulo(titulo: string): string | null {
    const lienzo = document.createElement('canvas')
    lienzo.width = SALIDA_ANCHO
    lienzo.height = SALIDA_ANCHO * ALTO / ANCHO
    const c = lienzo.getContext('2d')
    if (!c) return null
    const fondo = c.createLinearGradient(0, 0, lienzo.width, lienzo.height)
    fondo.addColorStop(0, '#0a7c8e')
    fondo.addColorStop(1, '#0b3a4d')
    c.fillStyle = fondo
    c.fillRect(0, 0, lienzo.width, lienzo.height)
    c.fillStyle = '#ffffff'
    c.font = '600 56px system-ui, sans-serif'
    c.textBaseline = 'top'
    const lineas: string[] = []
    let actual = ''
    for (const palabra of titulo.split(/\s+/)) {
      const prueba = actual ? `${actual} ${palabra}` : palabra
      if (c.measureText(prueba).width > lienzo.width - 160 && actual) {
        lineas.push(actual)
        actual = palabra
      } else actual = prueba
    }
    if (actual) lineas.push(actual)
    const visibles = lineas.slice(0, 5)
    const alto = visibles.length * 70
    visibles.forEach((l, i) => c.fillText(l, 80, (lienzo.height - alto) / 2 + i * 70))
    c.font = '500 28px system-ui, sans-serif'
    c.globalAlpha = 0.8
    c.fillText('Aula Stiwar', 80, lienzo.height - 80)
    return lienzo.toDataURL('image/jpeg', 0.85).replace(/^data:image\/jpeg;base64,/, '')
  }

  /** Dibuja la presentación; si no se deja y hay título, usa la portada con el título. */
  async function dibujar(html: string, titulo?: string) {
    const r = await generar(html)
    if (r.jpeg) return { jpeg: r.jpeg, respaldo: false, motivo: '' }
    const motivo = r.motivo || 'la presentación no devolvió ninguna imagen'
    const respaldo = titulo ? portadaConTitulo(titulo) : null
    return { jpeg: respaldo, respaldo: !!respaldo, motivo }
  }

  type Resultado = { estado: 'dibujada' | 'respaldo' | 'fallo', motivo: string }

  async function enviar(url: string, html: string, titulo?: string): Promise<Resultado> {
    const d = await dibujar(html, titulo)
    if (!d.jpeg) return { estado: 'fallo', motivo: d.motivo }
    try {
      await $fetch(url, { method: 'PUT', body: { imagen: d.jpeg } })
      return { estado: d.respaldo ? 'respaldo' : 'dibujada', motivo: d.motivo }
    } catch (e) {
      return { estado: 'fallo', motivo: `no se pudo guardar la imagen (${mensajeDe(e)})` }
    }
  }

  /** Genera y guarda la miniatura de una clase. */
  const guardarClase = (materia: string, numero: number, html: string, titulo?: string) =>
    enviar(`/api/admin/clases/${materia}/${numero}/miniatura`, html, titulo)

  const guardarPonencia = (slug: string, html: string, titulo?: string) =>
    enviar(`/api/admin/ponencias/${slug}/miniatura`, html, titulo)

  return { generar, guardarClase, guardarPonencia }
}
