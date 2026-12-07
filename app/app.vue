<script setup lang="ts">
import { es } from '@nuxt/ui/locale'

useHead({
  htmlAttrs: { lang: 'es' },
  link: [{ rel: 'icon', href: '/favicon.ico' }]
})

useSeoMeta({
  description: SITIO.descripcion
})
</script>

<template>
  <UApp :locale="es">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
