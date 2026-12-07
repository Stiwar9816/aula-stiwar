<script setup lang="ts">
const props = defineProps<{ ponencias: Ponencia[] }>()
const LIMITE = 3
const visibles = computed(() => props.ponencias.slice(0, LIMITE))
</script>

<template>
  <section
    v-if="ponencias.length"
    id="ponencias"
    class="scroll-mt-20 py-10"
  >
    <UContainer>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <ComunTituloSeccion
          eyebrow="Ponencias"
          titulo="Charlas fuera del aula."
          descripcion="Las presentaciones de las ponencias que doy en eventos y comunidades."
        />
        <UButton
          v-if="ponencias.length > LIMITE"
          to="/ponencias"
          label="Ver todas"
          variant="outline"
          color="neutral"
          :trailing-icon="ICONOS.flecha"
        />
      </div>
      <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <PublicoTarjetaPonencia
          v-for="(p, i) in visibles"
          :key="p.slug"
          :ponencia="p"
          :indice="i"
        />
      </div>
    </UContainer>
  </section>
</template>
