<script setup lang="ts">
const props = withDefaults(defineProps<{
  /** compacto: marca y nombre. completo: con el lema. marca: solo las carpetas. */
  variante?: 'compacto' | 'completo' | 'marca'
  /** Para fondos oscuros fijos (barra lateral, pie). Sin esto sigue el modo de color. */
  sobreOscuro?: boolean
  tamano?: 'sm' | 'md' | 'lg'
  /** Vacío cuando el enlace que lo envuelve ya dice el nombre. */
  alt?: string
}>(), { variante: 'compacto', sobreOscuro: false, tamano: 'md', alt: undefined })

// Proporciones reales de cada PNG, para que el navegador reserve el espacio antes de cargarlo.
const MEDIDAS = {
  compacto: { claro: '/marca/auloteca-compacto.png', oscuro: '/marca/auloteca-compacto-oscuro.png', ancho: 755, alto: 240 },
  completo: { claro: '/marca/auloteca-logo.png', oscuro: '/marca/auloteca-logo-oscuro.png', ancho: 762, alto: 240 },
  marca: { claro: '/marca/auloteca-marca.png', oscuro: '/marca/auloteca-marca.png', ancho: 255, alto: 256 }
} as const

const ALTURAS = { sm: 'h-8', md: 'h-10', lg: 'h-14' } as const

const medida = computed(() => MEDIDAS[props.variante])
const texto = computed(() => props.alt ?? SITIO.nombre)
</script>

<template>
  <span class="inline-flex shrink-0 items-center">
    <!-- Dos imágenes y se muestra una: el navegador no pide la que queda oculta. -->
    <img
      :src="medida.claro"
      :alt="texto"
      :width="medida.ancho"
      :height="medida.alto"
      loading="lazy"
      decoding="async"
      :class="[ALTURAS[tamano], 'w-auto', sobreOscuro ? 'hidden' : 'block dark:hidden']"
    >
    <img
      :src="medida.oscuro"
      :alt="texto"
      :width="medida.ancho"
      :height="medida.alto"
      loading="lazy"
      decoding="async"
      :class="[ALTURAS[tamano], 'w-auto', sobreOscuro ? 'block' : 'hidden dark:block']"
    >
  </span>
</template>
