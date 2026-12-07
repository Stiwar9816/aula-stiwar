<script setup lang="ts">
useSeoMeta({
  title: 'Presentaciones de clase',
  description: SITIO.descripcion
})

const { data } = await useFetch('/api/materias', { default: () => ({ materias: [], clases: [] }) })
const materias = computed(() => data.value.materias)
const clases = computed<Presentacion[]>(() => data.value.clases)
const { data: ponencias } = await useFetch<Ponencia[]>('/api/ponencias', { default: () => [] })

// Datos estructurados: quién es el autor y dónde se le encuentra.
const { redes } = useRuntimeConfig().public
useSchemaOrg([
  definePerson({
    name: SITIO.autor,
    jobTitle: SITIO.rol,
    worksFor: { '@type': 'CollegeOrUniversity', 'name': 'Uniclaretiana' },
    sameAs: [redes.github, redes.linkedin].filter(Boolean)
  })
])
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

    <PublicoPonencias :ponencias="ponencias" />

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
            v-for="(materia, i) in materias"
            :key="materia.slug"
            :materia="materia"
            :clases="materia.publicadas"
            :indice="i"
          />
        </div>
      </UContainer>
    </section>
  </div>
</template>
