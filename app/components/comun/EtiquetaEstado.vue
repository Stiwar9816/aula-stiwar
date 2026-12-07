<script setup lang="ts">
// «nueva» solo se usa en el sitio público (una clase de esta semana); en el panel solo hay publicada y borrador.
const props = defineProps<{ estado: EstadoPresentacion | 'nueva' }>()

const ESTADOS = {
  publicada: { texto: 'Publicada', icono: ICONOS.exito, clase: 'bg-success-tint text-success-text' },
  borrador: { texto: 'Borrador', icono: ICONOS.borrador, clase: 'bg-warning-tint text-warning-text' },
  nueva: { texto: 'Nueva', icono: ICONOS.nueva, clase: 'bg-surface-tint text-brand-text' }
} as const

const e = computed(() => ESTADOS[props.estado])
</script>

<template>
  <!-- El icono y el texto dicen el estado; el color solo lo refuerza. -->
  <span
    class="inline-flex shrink-0 items-center gap-1.5 rounded-full py-1 pr-3 pl-2.5 text-badge ring-1 ring-current/15 ring-inset"
    :class="e.clase"
  >
    <UIcon
      :name="e.icono"
      class="size-3.5"
      aria-hidden="true"
    />
    {{ e.texto }}
  </span>
</template>
