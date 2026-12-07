<script setup lang="ts">
// Vista previa de la primera diapositiva: la propia presentación, en un marco
// pequeño y sin interacción. Se carga solo cuando la fila entra en pantalla.
const props = withDefaults(defineProps<{
  /** Dirección de la presentación publicada (se carga en el marco). */
  src: string
  /** Si hay una miniatura guardada, se usa esta imagen y no se carga la presentación. */
  imagen?: string
  /** Clase de fondo mientras carga. */
  fondo?: string
  /** Ocupa todo el ancho en cualquier pantalla (por defecto es una miniatura angosta en pantallas anchas). */
  ancha?: boolean
}>(), { fondo: 'bg-surface-tint', ancha: false })

// Tamaño real en el que se dibuja la presentación antes de reducirla.
const ANCHO = 1280
const ALTO = 720

const marco = ref<HTMLElement>()
const visible = ref(false)
const lista = ref(false)
const escala = ref(0.15)

let observador: IntersectionObserver | undefined
let medidor: ResizeObserver | undefined

onMounted(() => {
  const el = marco.value
  if (!el || props.imagen) return
  const medir = () => {
    if (el.clientWidth > 0) escala.value = el.clientWidth / ANCHO
  }
  medir()
  medidor = new ResizeObserver(medir)
  medidor.observe(el)
  if (!('IntersectionObserver' in window)) {
    visible.value = true
    return
  }
  observador = new IntersectionObserver((entradas) => {
    if (entradas.some(e => e.isIntersecting)) {
      visible.value = true
      observador?.disconnect()
    }
  }, { rootMargin: '200px' })
  observador.observe(el)
})

onBeforeUnmount(() => {
  observador?.disconnect()
  medidor?.disconnect()
})
</script>

<template>
  <span
    ref="marco"
    class="relative block aspect-video w-full shrink-0 overflow-hidden rounded-md border border-hairline"
    :class="[fondo, { 'sm:w-44': !ancha }]"
    aria-hidden="true"
  >
    <img
      v-if="imagen"
      :src="imagen"
      alt=""
      loading="lazy"
      decoding="async"
      class="absolute inset-0 size-full object-cover"
    >
    <iframe
      v-else-if="visible"
      :src="src"
      title=""
      tabindex="-1"
      loading="lazy"
      sandbox="allow-scripts"
      class="pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-surface-card transition-opacity duration-300"
      :class="lista ? 'opacity-100' : 'opacity-0'"
      :style="{ width: `${ANCHO}px`, height: `${ALTO}px`, transform: `scale(${escala})` }"
      @load="lista = true"
    />
  </span>
</template>
