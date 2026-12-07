<script setup lang="ts">
const abierto = ref(false)

defineShortcuts({
  'meta_k': { handler: () => { abierto.value = true }, usingInput: true },
  '/': () => { abierto.value = true }
})
</script>

<template>
  <UModal
    v-model:open="abierto"
    title="Buscar"
    description="Clases, materias, ponencias y archivos del sitio."
    :ui="{ content: 'sm:max-w-xl', header: 'sr-only' }"
  >
    <UButton
      color="neutral"
      variant="ghost"
      :icon="ICONOS.buscar"
      aria-label="Buscar en el sitio"
      class="sm:hidden"
    />
    <UButton
      color="neutral"
      variant="outline"
      :leading-icon="ICONOS.buscar"
      class="hidden min-w-44 justify-start text-ink-muted sm:inline-flex"
      aria-label="Buscar en el sitio"
    >
      Buscar
      <UKbd
        value="meta"
        class="ml-auto"
      />
      <UKbd value="K" />
    </UButton>

    <template #body>
      <PublicoPanelBusqueda @elegido="abierto = false" />
    </template>
  </UModal>
</template>
