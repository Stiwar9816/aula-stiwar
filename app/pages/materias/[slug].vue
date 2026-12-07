<script setup lang="ts">
const slug = String(useRoute().params.slug)
const { data } = await useFetch(`/api/materias/${slug}`)
if (!data.value) throw createError({ statusCode: 404, statusMessage: 'Materia no encontrada', fatal: true })

const materia = computed(() => data.value!.materia)
const clases = computed(() => data.value!.clases)
const materiales = computed(() => data.value!.materiales)
const adjuntosDe = (numero: number) => materiales.value.filter(a => a.numero === numero).length
// Los materiales se agrupan por clase para que se entienda de dónde viene cada uno.
const gruposMateriales = computed(() => clases.value
  .map(c => ({ clase: c, archivos: materiales.value.filter(a => a.numero === c.numero) }))
  .filter(g => g.archivos.length))

// Al compartir la materia sale la miniatura de su clase más reciente, si la hay.
const ultimaConMiniatura = clases.value.findLast(c => c.tieneMiniatura)
useSeoMeta({
  title: materia.value.nombre,
  description: materia.value.descripcion,
  ogImage: ultimaConMiniatura ? `/m/${slug}/${ultimaConMiniatura.numero}.jpg` : '/og-default.jpg',
  ogImageWidth: ultimaConMiniatura ? 960 : 1200,
  ogImageHeight: ultimaConMiniatura ? 540 : 630
})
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
      :eyebrow="materia.etiqueta"
      :titulo="materia.nombre"
      :descripcion="materia.descripcion"
    />

    <div class="mt-10 flex flex-col gap-4">
      <PublicoFilaClase
        v-for="(clase, i) in clases"
        :key="clase.numero"
        :indice="i"
        :presentacion="clase"
        :color="materia.color"
        :adjuntos="adjuntosDe(clase.numero)"
      />
      <ComunEstadoVacio
        v-if="clases.length === 0"
        icono="presentacion"
        titulo="Todavía no hay clases publicadas"
        descripcion="Las presentaciones se irán publicando a medida que avance la materia."
      />
    </div>

    <section
      v-if="gruposMateriales.length"
      id="materiales"
      class="mt-16"
      aria-label="Materiales de la materia"
    >
      <ComunTituloSeccion
        eyebrow="Materiales"
        titulo="Materiales de apoyo"
        descripcion="Talleres, guías de comandos y otros archivos para consultar durante la materia."
      />
      <div class="mt-8 grid gap-4 md:grid-cols-2">
        <div
          v-for="(grupo, i) in gruposMateriales"
          :key="grupo.clase.numero"
          class="animar-entrada rounded-lg border border-hairline bg-surface-card p-5 shadow-card"
          :style="{ '--i': i }"
        >
          <h3 class="text-subtitle text-ink">
            <span class="text-ink-muted">Clase {{ grupo.clase.numero }} ·</span> {{ grupo.clase.titulo }}
          </h3>
          <ul class="mt-3 flex flex-col gap-1">
            <li
              v-for="a in grupo.archivos"
              :key="a.id"
            >
              <a
                :href="`/a/${a.id}/${encodeURIComponent(a.nombre)}`"
                class="group/a flex items-center gap-3 rounded-md px-2 py-2 transition hover:bg-surface-tint focus-visible:outline-2 focus-visible:outline-focus"
              >
                <BaseIcono
                  nombre="descargar"
                  class="shrink-0 text-brand-text"
                />
                <span class="min-w-0 flex-1 truncate text-label text-ink">{{ a.nombre }}</span>
                <span class="shrink-0 text-small text-ink-muted">{{ formatoPeso(a.tamano) }}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </UContainer>
</template>
