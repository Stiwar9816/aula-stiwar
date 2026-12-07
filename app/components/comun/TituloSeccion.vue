<script setup lang="ts">
defineProps<{
  eyebrow?: string
  titulo: string
  descripcion?: string
}>()
</script>

<template>
  <header class="max-w-2xl">
    <p
      v-if="eyebrow"
      class="text-eyebrow uppercase text-brand-text"
    >
      {{ eyebrow }}
    </p>
    <h2 class="mt-2 text-title-2 text-ink sm:text-title-1">
      {{ titulo }}
    </h2>
    <p
      v-if="descripcion"
      class="mt-3 text-lead text-ink-muted"
    >
      {{ descripcion }}
    </p>
  </header>
</template>
