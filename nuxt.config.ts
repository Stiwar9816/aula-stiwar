// https://nuxt.com/docs/api/configuration/nuxt-config
import { SITIO } from './shared/utils/sitio'

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxtjs/seo'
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

  routeRules: {
    '/': { prerender: true }
  },

  compatibilityDate: '2026-06-30',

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
    disallow: ['/admin']
  }
})
