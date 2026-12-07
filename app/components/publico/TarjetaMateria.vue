<script setup lang="ts">
const props = defineProps<{
  materia: Materia
  /** Clases publicadas de esta materia. */
  clases: number
}>()

const color = computed(() => CLASES_MATERIA[props.materia.color])
</script>

<template>
  <NuxtLink
    :to="`/materias/${materia.slug}`"
    class="group flex h-full flex-col rounded-lg border border-hairline bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-focus"
  >
    <span
      class="flex size-12 items-center justify-center rounded-full"
      :class="[color.fondo, color.texto]"
    >
      <BaseIcono
        :nombre="materia.icono"
        tamano="lg"
      />
    </span>

    <p
      v-if="materia.etiqueta"
      class="mt-5 text-eyebrow uppercase"
      :class="color.texto"
    >
      {{ materia.etiqueta }}
    </p>
    <h3
      class="text-title-3 text-ink"
      :class="materia.etiqueta ? 'mt-1' : 'mt-5'"
    >
      {{ materia.nombre }}
    </h3>
    <p class="mt-2 text-body text-ink-muted">
      {{ materia.descripcion }}
    </p>

    <p class="mt-auto flex items-center justify-between pt-6 text-label text-ink">
      <span>{{ clases === 0 ? 'Próximamente' : clases === 1 ? '1 clase' : `${clases} clases` }}</span>
      <BaseIcono
        nombre="flecha"
        class="transition group-hover:translate-x-1"
      />
    </p>
  </NuxtLink>
</template>
