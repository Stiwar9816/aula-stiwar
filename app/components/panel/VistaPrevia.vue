<script setup lang="ts">
defineProps<{ html?: string }>()
</script>

<template>
  <div class="overflow-hidden rounded-lg border border-hairline bg-surface-card">
    <iframe
      v-if="html"
      :srcdoc="html"
      sandbox="allow-scripts"
      title="Vista previa de la presentación"
      class="aspect-video min-h-72 w-full bg-surface-card"
    />
    <div
      v-else
      class="flex aspect-video min-h-72 items-center justify-center px-6 text-center text-body text-ink-muted"
    >
      Cuando elijas el archivo, la presentación se verá aquí.
    </div>
  </div>
</template>
