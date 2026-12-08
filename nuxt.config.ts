// https://nuxt.com/docs/api/configuration/nuxt-config
import { SITIO } from './shared/utils/sitio'

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxtjs/seo',
    'nuxt-auth-utils',
    '@vercel/speed-insights'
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
    '/ponencias': { isr: 300 },
    // Cabeceras básicas para todo el sitio. No se prohíbe el iframe aquí: las presentaciones se muestran dentro de él.
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
      }
    },
    // El panel no se guarda en cachés, no se indexa y no puede incrustarse en otra página.
    '/admin/**': {
      headers: { 'X-Frame-Options': 'DENY', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
    }
  },

  compatibilityDate: '2026-06-30',

  nitro: {
    vercel: {
      // Token con el que el panel pide a Vercel regenerar las páginas con caché (ver server/utils/revalidar.ts).
      // Vercel exige al menos 32 caracteres. Sin la variable, las páginas se renuevan solo al vencer isr.
      config: { bypassToken: process.env.ISR_BYPASS_TOKEN }
    }
  },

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
