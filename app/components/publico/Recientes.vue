<script setup lang="ts">
const props = defineProps<{
  clases: Presentacion[]
  materias: Materia[]
}>()

const filas = computed(() => recientes(props.clases).flatMap((clase) => {
  const materia = props.materias.find(m => m.slug === clase.materia)
  return materia ? [{ clase, materia }] : []
}))
</script>

<template>
  <section
    v-if="filas.length"
    class="py-10"
  >
    <UContainer>
      <ComunTituloSeccion
        eyebrow="Novedades"
        titulo="Clases publicadas recientemente"
      />
      <div class="mt-8 flex flex-col gap-4">
        <PublicoFilaClase
          v-for="(fila, i) in filas"
          :key="`${fila.clase.materia}-${fila.clase.numero}`"
          :presentacion="fila.clase"
          :color="fila.materia.color"
          :materia-nombre="fila.materia.nombre"
          :indice="i"
        />
      </div>
    </UContainer>
  </section>
</template>
