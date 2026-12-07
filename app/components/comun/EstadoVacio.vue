<script setup lang="ts">
defineProps<{
  icono?: NombreIcono
  titulo: string
  descripcion?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center rounded-lg border border-dashed border-border-control bg-surface-card px-6 py-14 text-center">
    <span class="flex size-14 items-center justify-center rounded-full bg-surface-tint text-brand-text">
      <BaseIcono
        :nombre="icono ?? 'lista'"
        tamano="lg"
      />
    </span>
    <h3 class="mt-5 text-title-3 text-ink">
      {{ titulo }}
    </h3>
    <p
      v-if="descripcion"
      class="mt-2 max-w-md text-body text-ink-muted"
    >
      {{ descripcion }}
    </p>
    <div class="mt-6 empty:hidden">
      <slot />
    </div>
  </div>
</template>
