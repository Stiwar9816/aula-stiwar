<script setup lang="ts">
const props = defineProps<{
  presentacion: Presentacion
  color: ColorMateria
  /** Si se da, se muestra sobre el título (útil cuando la lista mezcla materias). */
  materiaNombre?: string
}>()

const estilo = computed(() => CLASES_MATERIA[props.color])
const { guardar } = useUltimaClase()
// Las presentaciones son archivos estáticos: se abren con un enlace normal.
const enlace = computed(() => `/p/${props.presentacion.materia}/${props.presentacion.numero}/`)
</script>

<template>
  <a
    :href="enlace"
    class="group flex items-center gap-5 rounded-lg border border-hairline bg-surface-card p-5 shadow-card transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-focus"
    @click="guardar({ materia: presentacion.materia, numero: presentacion.numero })"
  >
    <span
      class="flex size-12 shrink-0 items-center justify-center rounded-full text-label"
      :class="[estilo.fondo, estilo.texto]"
    >
      {{ String(presentacion.numero).padStart(2, '0') }}
    </span>
    <span class="min-w-0 flex-1">
      <span
        v-if="materiaNombre"
        class="block text-eyebrow uppercase"
        :class="estilo.texto"
      >{{ materiaNombre }}</span>
      <span class="block text-subtitle text-ink">{{ presentacion.titulo }}</span>
      <span class="mt-1 block text-small text-ink-muted">{{ presentacion.resumen }}</span>
    </span>
    <span class="hidden items-center gap-2 text-small text-ink-subtle sm:flex">
      <BaseIcono
        nombre="calendario"
        tamano="sm"
      />
      {{ fechaCorta(presentacion.fecha) }}
    </span>
    <BaseIcono
      nombre="flecha"
      class="text-ink transition group-hover:translate-x-1"
    />
  </a>
</template>
