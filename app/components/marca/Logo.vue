<script setup lang="ts">
withDefaults(defineProps<{ compacto?: boolean }>(), { compacto: false })
</script>

<template>
  <span class="inline-flex items-center gap-3">
    <!-- Monograma: colores fijos, igual en claro y oscuro. -->
    <svg
      class="size-10 shrink-0"
      viewBox="0 0 64 64"
      role="img"
      aria-label="SA"
    >
      <rect
        width="64"
        height="64"
        rx="16"
        fill="#0A7C8E"
      />
      <text
        x="32"
        y="41"
        text-anchor="middle"
        font-family="'Plus Jakarta Sans', system-ui, sans-serif"
        font-size="26"
        font-weight="800"
        fill="#FFFFFF"
      >SA</text>
    </svg>
    <span
      v-if="!compacto"
      class="flex flex-col"
    >
      <span class="text-label text-ink">{{ SITIO.nombre }}</span>
      <span class="text-small text-ink-subtle">{{ SITIO.programa }}</span>
    </span>
  </span>
</template>
