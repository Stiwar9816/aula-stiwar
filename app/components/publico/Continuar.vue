<script setup lang="ts">
const props = defineProps<{
  clases: Presentacion[]
  materias: Materia[]
}>()

const { guardada, lista, olvidar } = useUltimaClase()

// Hasta que el navegador haya leído lo guardado, no se muestra nada.
const clase = computed(() => lista.value ? resolverUltima(guardada.value, props.clases) : null)
const materia = computed(() => props.materias.find(m => m.slug === clase.value?.materia))
</script>

<template>
  <section
    v-if="clase && materia"
    aria-label="Continuar donde ibas"
    class="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-hairline bg-surface-card p-4 shadow-card"
  >
    <span
      class="flex size-10 shrink-0 items-center justify-center rounded-full"
      :class="[CLASES_MATERIA[materia.color].fondo, CLASES_MATERIA[materia.color].texto]"
    >
      <BaseIcono :nombre="materia.icono" />
    </span>
    <p class="min-w-0 flex-1 basis-48 text-small text-ink-muted">
      <span class="block text-label text-ink">Sigue con {{ materia.nombre }} · Clase {{ clase.numero }}</span>
      {{ clase.titulo }}
    </p>
    <div class="flex items-center gap-2">
      <UButton
        label="Continuar"
        :to="`/p/${clase.materia}/${clase.numero}/`"
        external
        :trailing-icon="ICONOS.flecha"
        size="sm"
      />
      <UButton
        label="Ahora no"
        color="neutral"
        variant="ghost"
        size="sm"
        @click="olvidar"
      />
    </div>
  </section>
</template>
