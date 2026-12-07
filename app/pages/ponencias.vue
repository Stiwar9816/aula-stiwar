<script setup lang="ts">
useSeoMeta({
  title: 'Ponencias',
  description: 'Las presentaciones de las ponencias de Stiwar Asprilla.'
})

const { data: ponencias } = await useFetch<Ponencia[]>('/api/ponencias', { default: () => [] })
</script>

<template>
  <UContainer class="py-14 sm:py-20">
    <ComunTituloSeccion
      eyebrow="Ponencias"
      titulo="Charlas fuera del aula."
      descripcion="Las presentaciones de las ponencias que doy en eventos y comunidades."
    />
    <div
      v-if="ponencias.length"
      class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      <PublicoTarjetaPonencia
        v-for="(p, i) in ponencias"
        :key="p.slug"
        :ponencia="p"
        :indice="i"
      />
    </div>
    <ComunEstadoVacio
      v-else
      class="mt-10"
      icono="ponencia"
      titulo="Aún no hay ponencias publicadas"
      descripcion="Cuando suba una ponencia, la presentación aparecerá aquí."
    />
  </UContainer>
</template>
