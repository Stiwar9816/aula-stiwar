// https://nuxt.com/docs/api/configuration/nuxt-config
import { SITIO } from './shared/utils/sitio'

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxtjs/seo',
    'nuxt-auth-utils'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  // @nuxtjs/seo. La URL pública sale sola de Vercel (o de NUXT_SITE_URL).
  site: {
    name: SITIO.nombre,
    defaultLocale: 'es'
  },

  ui: {
    eslint: {
      rules: {
        'no-unknown-classes': 'error',
        'no-conflicting-classes': 'error',
        'no-palette-colors': 'error'
      }
    }
  },

  // NUXT_ADMIN_EMAIL y NUXT_ADMIN_PASSWORD llenan esto en el servidor; nunca llegan al navegador.
  runtimeConfig: {
    admin: { email: '', password: '' },
    public: { redes: { ...SITIO.redes } }
  },

  routeRules: {
    '/': { isr: 300 },
    '/materias/**': { isr: 300 },
    '/ponencias': { isr: 300 }
  },

  compatibilityDate: '2026-06-30',

  vite: {
    build: {
      // Aviso informativo de Vite 8 sobre el tiempo de los plugins; no indica ningún problema.
      rolldownOptions: { checks: { pluginTimings: false } }
    }
  },
  // Sin contenido pensado para asistentes de IA (llms.txt, versión en Markdown): ese módulo se lleva mal con isr.
  aiReady: { enabled: false },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  // Los iconos usados se incrustan en el cliente: no se piden a internet.
  icon: {
    clientBundle: { scan: true },
    serverBundle: 'local'
  },
  ogImage: {
    // Se activará cuando haya una imagen de portada pensada.
    enabled: false
  },
  robots: {
    disallow: ['/admin', '/diseno', '/buscar']
  },
  // El mapa del sitio suma las clases y ponencias publicadas, que salen de la base de datos.
  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    exclude: ['/admin/**', '/diseno/**', '/buscar']
  },
  // Sin protección de versiones: las páginas con caché (isr) no pueden convivir con la cookie que esta pone
  // en cada documento. Si alguien tiene la página abierta durante una publicación, basta con recargar.
  skewProtection: { enabled: false }
})
