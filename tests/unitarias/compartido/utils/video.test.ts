import { describe, expect, it } from 'vitest'
import { analizarVideo } from '../../../../shared/utils/video'

describe('analizarVideo', () => {
  const ID = 'dQw4w9WgXcQ'

  it('reconoce los distintos enlaces de YouTube y arma el reproductor sin cookies', () => {
    const casos = [
      `https://www.youtube.com/watch?v=${ID}`,
      `https://youtube.com/watch?v=${ID}&t=42s`,
      `https://m.youtube.com/watch?v=${ID}`,
      `https://youtu.be/${ID}?si=abc`,
      `https://www.youtube.com/shorts/${ID}`,
      `https://www.youtube.com/embed/${ID}`,
      `https://www.youtube.com/live/${ID}`
    ]
    for (const url of casos) {
      expect(analizarVideo(url), url).toEqual({
        proveedor: 'youtube',
        embed: `https://www.youtube-nocookie.com/embed/${ID}`,
        miniatura: `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`
      })
    }
  })

  it('reconoce Vimeo, con y sin el código de los videos no listados', () => {
    expect(analizarVideo('https://vimeo.com/123456789')).toEqual({ proveedor: 'vimeo', embed: 'https://player.vimeo.com/video/123456789' })
    expect(analizarVideo('https://vimeo.com/123456789/ab12cd34ef')).toEqual({ proveedor: 'vimeo', embed: 'https://player.vimeo.com/video/123456789?h=ab12cd34ef' })
  })

  it('reconoce un archivo de Google Drive y usa su vista incrustable', () => {
    expect(analizarVideo('https://drive.google.com/file/d/1AbC_dEf-9/view?usp=sharing')).toEqual({
      proveedor: 'drive', embed: 'https://drive.google.com/file/d/1AbC_dEf-9/preview'
    })
  })

  it('cualquier otro enlace https se muestra como enlace, sin incrustar', () => {
    expect(analizarVideo('https://notebooklm.google.com/notebook/abc123')).toEqual({ proveedor: 'enlace' })
    expect(analizarVideo('https://ejemplo.com/clase.mp4')).toEqual({ proveedor: 'enlace' })
  })

  it('un identificador raro de YouTube no se incrusta', () => {
    expect(analizarVideo('https://www.youtube.com/watch?v=<script>')).toEqual({ proveedor: 'enlace' })
    expect(analizarVideo('https://www.youtube.com/')).toEqual({ proveedor: 'enlace' })
  })

  it('devuelve null si no es una dirección https válida', () => {
    expect(analizarVideo('http://youtu.be/dQw4w9WgXcQ')).toBeNull()
    expect(analizarVideo('javascript:alert(1)')).toBeNull()
    expect(analizarVideo('no es un enlace')).toBeNull()
    expect(analizarVideo('')).toBeNull()
  })

  it('no se deja engañar por dominios que solo se parecen', () => {
    expect(analizarVideo(`https://youtube.com.malo.com/watch?v=${ID}`)).toEqual({ proveedor: 'enlace' })
    expect(analizarVideo(`https://malo.com/?u=youtube.com/watch?v=${ID}`)).toEqual({ proveedor: 'enlace' })
  })
})
