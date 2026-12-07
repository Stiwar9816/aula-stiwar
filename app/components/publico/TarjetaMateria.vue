<script setup lang="ts">
const props = defineProps<{
  materia: Materia
  /** Clases publicadas de esta materia. */
  clases: number
  /** Posición en la lista, para escalonar la entrada. */
  indice?: number
}>()

const color = computed(() => CLASES_MATERIA[props.materia.color])
const conteo = computed(() => props.clases === 0 ? 'Próximamente' : props.clases === 1 ? '1 clase' : `${props.clases} clases`)
</script>

<template>
  <NuxtLink
    :to="`/materias/${materia.slug}`"
    class="group relative flex min-h-64 h-full flex-col overflow-hidden rounded-xl border border-hairline bg-linear-to-br to-surface-card to-85% p-7 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-float focus-visible:outline-2 focus-visible:outline-focus"
    :class="[color.degradado, 'animar-entrada']"
    :style="{ '--i': indice ?? 0 }"
  >
    <!-- Icono grande de la materia, recortado en la esquina. -->
    <span
      class="pointer-events-none absolute -right-12 -bottom-12 flex size-56 items-center justify-center rounded-full opacity-25 transition duration-500 group-hover:scale-105 group-hover:-rotate-6"
      :class="[color.fondo, color.texto]"
      aria-hidden="true"
    >
      <UIcon
        :name="ICONOS[materia.icono]"
        class="size-32 -translate-x-3 -translate-y-3 stroke-[1.25]"
      />
    </span>

    <div class="relative max-w-[68%]">
      <p
        v-if="materia.etiqueta"
        class="text-eyebrow uppercase"
        :class="color.texto"
      >
        {{ materia.etiqueta }}
      </p>
      <h3 class="mt-2 text-title-2 text-ink">
        {{ materia.nombre }}
      </h3>
      <p class="mt-3 line-clamp-3 text-body text-ink-muted">
        {{ materia.descripcion }}
      </p>
    </div>

    <p class="relative mt-auto flex items-center gap-3 pt-8 text-label uppercase">
      <span
        class="flex size-9 items-center justify-center rounded-full bg-surface-card shadow-card transition group-hover:translate-x-1"
        :class="color.texto"
      >
        <BaseIcono
          nombre="flecha"
          tamano="sm"
        />
      </span>
      <span :class="color.texto">Ver clases</span>
      <span class="text-ink-subtle normal-case">· {{ conteo }}</span>
    </p>
  </NuxtLink>
</template>
