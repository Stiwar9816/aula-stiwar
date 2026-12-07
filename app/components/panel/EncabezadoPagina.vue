<script setup lang="ts">
defineProps<{
  titulo: string
  descripcion?: string
}>()
</script>

<template>
  <header class="flex flex-wrap items-start justify-between gap-4">
    <div>
      <h1 class="text-title-2 text-ink">
        {{ titulo }}
      </h1>
      <p
        v-if="descripcion"
        class="mt-1 text-body text-ink-muted"
      >
        {{ descripcion }}
      </p>
    </div>
    <div class="flex items-center gap-3 empty:hidden">
      <slot />
    </div>
  </header>
</template>
