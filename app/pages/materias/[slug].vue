<script setup lang="ts">
const route = useRoute()
const materia = MATERIAS_SEMILLA.find(m => m.slug === route.params.slug)
if (!materia) throw createError({ statusCode: 404, statusMessage: 'Materia no encontrada', fatal: true })

useSeoMeta({ title: materia.nombre, description: materia.descripcion })

// Provisional: cuando exista la base de datos, esto viene de la API.
const clases: Presentacion[] = []
</script>

<template>
  <UContainer class="py-14">
    <NuxtLink
      to="/#materias"
      class="inline-flex items-center gap-2 text-label text-brand-text focus-visible:outline-2 focus-visible:outline-focus"
    >
      <BaseIcono
        nombre="volver"
        tamano="sm"
      />
      Todas las materias
    </NuxtLink>

    <ComunTituloSeccion
      class="mt-6"
      :eyebrow="materia!.etiqueta"
      :titulo="materia!.nombre"
      :descripcion="materia!.descripcion"
    />

    <div class="mt-10 flex flex-col gap-4">
      <PublicoFilaClase
        v-for="clase in clases"
        :key="clase.numero"
        :presentacion="clase"
        :color="materia!.color"
      />
      <ComunEstadoVacio
        v-if="clases.length === 0"
        icono="presentacion"
        titulo="Aún no hay clases publicadas"
        descripcion="Las presentaciones aparecerán aquí a medida que se den las clases."
      />
    </div>
  </UContainer>
</template>
