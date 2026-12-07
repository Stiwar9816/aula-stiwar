<script setup lang="ts">
useSeoMeta({
  title: 'Presentaciones de clase',
  description: SITIO.descripcion
})

// Provisional: cuando exista la base de datos, esto viene de la API.
// En producción la lista va vacía para no publicar clases falsas.
const materias = MATERIAS_SEMILLA
const clases: Presentacion[] = import.meta.dev ? PRESENTACIONES_MUESTRA : []
const clasesPublicadas = (slug: string) => clases.filter(c => c.materia === slug && c.estado === 'publicada').length
</script>

<template>
  <div>
    <PublicoHero
      :eyebrow="SITIO.programa"
      titulo="Tu clase, en el navegador."
      descripcion="Las presentaciones de cada materia, en orden y disponibles a cualquier hora."
      :accion="{ label: 'Ver las materias', to: '#materias' }"
      imagen="/img/stiwar-docente.png"
      texto-imagen="Stiwar Asprilla con los brazos cruzados frente a un tablero con diagramas"
    >
      <template #extra>
        <PublicoContinuar
          :clases="clases"
          :materias="materias"
        />
      </template>
    </PublicoHero>

    <PublicoBeneficios />

    <PublicoRecientes
      :clases="clases"
      :materias="materias"
    />

    <section
      id="materias"
      class="scroll-mt-20 py-10"
    >
      <UContainer>
        <ComunTituloSeccion
          eyebrow="Materias"
          titulo="Cada materia, con sus clases en orden."
        />
        <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <PublicoTarjetaMateria
            v-for="materia in materias"
            :key="materia.slug"
            :materia="materia"
            :clases="clasesPublicadas(materia.slug)"
          />
        </div>
      </UContainer>
    </section>
  </div>
</template>
