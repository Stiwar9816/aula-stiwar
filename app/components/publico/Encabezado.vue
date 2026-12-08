<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const enlaces: NavigationMenuItem[] = [
  { label: 'Materias', to: '/#materias' },
  { label: 'Ponencias', to: '/ponencias' }
]
</script>

<template>
  <UHeader
    :ui="{ root: 'bg-surface-page/90 border-hairline' }"
    :toggle="{ color: 'neutral', variant: 'ghost' }"
  >
    <template #left>
      <NuxtLink
        to="/"
        class="rounded-lg focus-visible:outline-2 focus-visible:outline-focus"
        :aria-label="`${SITIO.nombre}, ir al inicio`"
      >
        <MarcaLogo alt="" />
      </NuxtLink>
    </template>

    <UNavigationMenu
      :items="enlaces"
      variant="link"
    />

    <template #right>
      <PublicoBuscador />
      <UColorModeButton />
    </template>

    <template #body>
      <UNavigationMenu
        :items="enlaces"
        orientation="vertical"
        class="-mx-2.5"
      />
    </template>
  </UHeader>
</template>
