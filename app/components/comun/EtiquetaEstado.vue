<script setup lang="ts">
defineProps<{ estado: EstadoPresentacion }>()
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-3 py-1 text-badge"
    :class="estado === 'publicada' ? 'bg-success-tint text-success-text' : 'bg-warning-tint text-warning-text'"
  >
    {{ estado === 'publicada' ? 'Publicada' : 'Borrador' }}
  </span>
</template>
