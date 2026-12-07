import { ICONOS } from './utils/iconos'

export default defineAppConfig({
  ui: {
    colors: {
      primary: 'teal',
      neutral: 'slate'
    },
    // Los iconos internos de Nuxt UI (cerrar, buscar, tema…) salen del mismo catálogo.
    icons: {
      arrowLeft: ICONOS.volver,
      arrowRight: ICONOS.flecha,
      check: ICONOS.confirmar,
      close: ICONOS.cerrar,
      copy: ICONOS.copiar,
      dark: ICONOS.luna,
      external: ICONOS.externo,
      eye: ICONOS.ver,
      eyeOff: ICONOS.ocultar,
      light: ICONOS.sol,
      loading: ICONOS.cargando,
      menu: ICONOS.menu,
      plus: ICONOS.mas,
      search: ICONOS.buscar,
      upload: ICONOS.subir
    },
    // Botones en forma de píldora, como en la identidad visual.
    button: {
      slots: {
        base: 'rounded-full font-semibold'
      }
    }
  }
})
