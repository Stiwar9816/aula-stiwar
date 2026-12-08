<script setup lang="ts">
import { es } from '@nuxt/ui/locale'

useHead({
  htmlAttrs: { lang: 'es' },
  link: [
    { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
    { rel: 'icon', type: 'image/png', href: '/icon-192.png', sizes: '192x192' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }
  ]
})

useSeoMeta({
  description: SITIO.descripcion,
  ogType: 'website',
  ogImage: '/og-default.jpg',
  ogImageWidth: 1200,
  ogImageHeight: 630
})
</script>

<template>
  <UApp :locale="es">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
