<script setup lang="ts">
const props = withDefaults(defineProps<{
  src?: string
  alt: string
  /** Radio superior del arco en px; el ancho de la imagen es el doble. */
  radio?: number
}>(), { radio: 180, src: undefined })

const fallo = ref(false)
const estilo = computed(() => ({ '--arch-r': `${props.radio}px` }))
</script>

<template>
  <div
    class="relative w-fit pr-5 pb-6"
    :style="estilo"
  >
    <!-- Arco de fondo, desplazado -->
    <div
      class="absolute top-6 left-5 aspect-[18/25] w-[calc(var(--arch-r)*2)] rounded-t-[var(--arch-r)] rounded-b-xl bg-surface-tint"
      aria-hidden="true"
    />
    <NuxtImg
      v-if="src && !fallo"
      :src="src"
      :alt="alt"
      width="720"
      height="1000"
      format="webp"
      class="relative block aspect-[18/25] w-[calc(var(--arch-r)*2)] rounded-t-[var(--arch-r)] rounded-b-xl object-cover shadow-float"
      @error="fallo = true"
    />
    <div
      v-else
      role="img"
      :aria-label="alt"
      class="relative flex aspect-[18/25] w-[calc(var(--arch-r)*2)] items-center justify-center rounded-t-[var(--arch-r)] rounded-b-xl bg-surface-card text-brand-text shadow-float"
    >
      <BaseIcono
        nombre="usuario"
        tamano="lg"
      />
    </div>
  </div>
</template>
