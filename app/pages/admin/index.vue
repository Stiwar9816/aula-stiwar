<script setup lang="ts">
definePageMeta({ layout: 'panel' })
useSeoMeta({ title: 'Resumen', robots: 'noindex' })

const { data: materias } = await useAdminFetch<MateriaConCuentas[]>('/api/admin/materias')
const { data: clases } = await useAdminFetch<Presentacion[]>('/api/admin/clases')
const { data: ponencias } = await useAdminFetch<Ponencia[]>('/api/admin/ponencias')

const totales = computed(() => ({
  materias: materias.value?.length ?? 0,
  publicadas: (materias.value ?? []).reduce((suma, m) => suma + m.publicadas, 0),
  borradores: (materias.value ?? []).reduce((suma, m) => suma + m.borradores, 0)
}))
const totalesPonencias = computed(() => ({
  publicadas: (ponencias.value ?? []).filter(p => p.estado === 'publicada').length,
  borradores: (ponencias.value ?? []).filter(p => p.estado === 'borrador').length
}))
const ponenciasBorrador = computed(() => (ponencias.value ?? []).filter(p => p.estado === 'borrador').slice(0, 6))
const hayContenido = computed(() => totales.value.materias > 0 || (ponencias.value?.length ?? 0) > 0)
const borradores = computed(() => (clases.value ?? []).filter(c => c.estado === 'borrador').slice(0, 6))
const nombreDe = (slug: string) => materias.value?.find(m => m.slug === slug)?.nombre ?? slug
</script>

<template>
  <div class="space-y-8">
    <PanelEncabezadoPagina
      titulo="Resumen"
      descripcion="Lo que hay publicado y lo que falta por publicar."
    >
      <UButton
        label="Nueva materia"
        :leading-icon="ICONOS.mas"
        to="/admin/materias"
      />
    </PanelEncabezadoPagina>

    <ComunEstadoVacio
      v-if="!hayContenido"
      icono="materia"
      titulo="Todavía no hay materias"
      descripcion="Crea la primera materia y después sube sus presentaciones."
    >
      <UButton
        label="Crear una materia"
        :leading-icon="ICONOS.mas"
        to="/admin/materias"
      />
    </ComunEstadoVacio>

    <template v-else>
      <dl class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div
          v-for="dato in [
            { etiqueta: 'Materias', valor: totales.materias },
            { etiqueta: 'Clases publicadas', valor: totales.publicadas },
            { etiqueta: 'Borradores', valor: totales.borradores },
            { etiqueta: 'Ponencias publicadas', valor: totalesPonencias.publicadas },
            { etiqueta: 'Ponencias en borrador', valor: totalesPonencias.borradores }
          ]"
          :key="dato.etiqueta"
          class="flex flex-col justify-between gap-1 rounded-lg border border-hairline bg-surface-card p-5 shadow-card"
        >
          <dt class="text-small text-ink-muted">
            {{ dato.etiqueta }}
          </dt>
          <dd class="text-title-1 text-ink">
            {{ dato.valor }}
          </dd>
        </div>
      </dl>

      <section aria-labelledby="titulo-borradores">
        <h2
          id="titulo-borradores"
          class="text-title-3 text-ink"
        >
          Borradores pendientes
        </h2>
        <ul
          v-if="borradores.length"
          class="mt-4 flex flex-col gap-3"
        >
          <li
            v-for="clase in borradores"
            :key="`${clase.materia}-${clase.numero}`"
          >
            <NuxtLink
              :to="`/admin/materias/${clase.materia}/clases/${clase.numero}`"
              class="flex items-center justify-between gap-4 rounded-lg border border-hairline bg-surface-card px-5 py-4 shadow-card focus-visible:outline-2 focus-visible:outline-focus"
            >
              <span class="min-w-0">
                <span class="block text-small text-ink-muted">{{ nombreDe(clase.materia) }} · Clase {{ clase.numero }}</span>
                <span class="block truncate text-subtitle text-ink">{{ clase.titulo }}</span>
              </span>
              <ComunEtiquetaEstado :estado="clase.estado" />
            </NuxtLink>
          </li>
        </ul>
        <p
          v-else
          class="mt-4 text-body text-ink-muted"
        >
          No hay borradores. Todo lo que subiste está publicado.
        </p>
      </section>

      <section
        v-if="ponenciasBorrador.length"
        aria-labelledby="titulo-ponencias-borrador"
      >
        <h2
          id="titulo-ponencias-borrador"
          class="text-title-3 text-ink"
        >
          Ponencias sin publicar
        </h2>
        <ul class="mt-4 flex flex-col gap-3">
          <li
            v-for="ponencia in ponenciasBorrador"
            :key="ponencia.slug"
          >
            <NuxtLink
              :to="`/admin/ponencias/${ponencia.slug}`"
              class="flex items-center justify-between gap-4 rounded-lg border border-hairline bg-surface-card px-5 py-4 shadow-card focus-visible:outline-2 focus-visible:outline-focus"
            >
              <span class="min-w-0">
                <span class="block text-small text-ink-muted">{{ detallePonencia(ponencia) || 'Ponencia' }}</span>
                <span class="block truncate text-subtitle text-ink">{{ ponencia.titulo }}</span>
              </span>
              <ComunEtiquetaEstado :estado="ponencia.estado" />
            </NuxtLink>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>
