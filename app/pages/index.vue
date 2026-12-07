<script setup lang="ts">
useSeoMeta({
  title: 'Presentaciones de clase',
  description: SITIO.descripcion
})

const { data } = await useFetch('/api/materias', { default: () => ({ materias: [], clases: [] }) })
const materias = computed(() => data.value.materias)
const clases = computed<Presentacion[]>(() => data.value.clases)
const { data: ponencias } = await useFetch<Ponencia[]>('/api/ponencias', { default: () => [] })

// Números reales para el encabezado y la última clase para la tarjeta que flota sobre la foto.
const cifras = computed(() => [
  { valor: materias.value.length, etiqueta: 'materias' },
  { valor: clases.value.filter(c => c.estado === 'publicada').length, etiqueta: 'clases' },
  { valor: ponencias.value.length, etiqueta: 'ponencias' }
])
const ultima = computed(() => {
  const clase = recientes(clases.value, 1)[0]
  const materia = clase && materias.value.find(m => m.slug === clase.materia)
  return clase && materia
    ? { materia: materia.nombre, titulo: clase.titulo, fecha: clase.fecha, enlace: `/p/${clase.materia}/${clase.numero}/` }
    : undefined
})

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
      titulo="Tu clase,"
      destacado="en el navegador."
      descripcion="Las presentaciones de cada materia, ordenadas por clase y listas para repasar cuando las necesites."
      :accion="{ label: 'Explorar materias', to: '#materias' }"
      :accion-secundaria="ponencias.length ? { label: 'Ver ponencias', to: '/ponencias' } : undefined"
      :cifras="cifras"
      :ultima="ultima"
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
          titulo="Elige una materia y sigue sus clases en orden."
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
