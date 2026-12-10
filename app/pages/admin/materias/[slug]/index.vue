<script setup lang="ts">
definePageMeta({ layout: 'panel' })

const slug = String(useRoute().params.slug)
const { manejarError, avisar } = useAdminApi()
const { data: materias, refresh: refrescarMaterias } = await useAdminFetch<MateriaConCuentas[]>('/api/admin/materias')
const materia = computed(() => materias.value?.find(m => m.slug === slug))
if (!materia.value) throw createError({ statusCode: 404, statusMessage: 'Materia no encontrada', fatal: true })
useSeoMeta({ title: materia.value.nombre, robots: 'noindex' })

const { data: clases, refresh } = await useAdminFetch<Presentacion[]>(`/api/admin/clases?materia=${slug}`)
const lista = computed(() => clases.value ?? [])

async function unidadesCambiaron() {
  await Promise.all([refrescarMaterias(), refresh()])
}

const borrando = ref<Presentacion>()
const confirmando = ref(false)

async function cambiarEstado(clase: Presentacion) {
  const nuevo = clase.estado === 'publicada' ? 'borrador' : 'publicada'
  try {
    await $fetch(`/api/admin/clases/${clase.materia}/${clase.numero}`, { method: 'PUT', body: { estado: nuevo } })
    await refresh()
    avisar(nuevo === 'publicada' ? 'Clase publicada' : 'Clase pasada a borrador')
  } catch (e) {
    await manejarError(e)
  }
}

async function borrar() {
  if (!borrando.value) return
  confirmando.value = true
  try {
    await $fetch(`/api/admin/clases/${borrando.value.materia}/${borrando.value.numero}`, { method: 'DELETE' })
    borrando.value = undefined
    await refresh()
    avisar('Clase borrada')
  } catch (e) {
    await manejarError(e)
  } finally {
    confirmando.value = false
  }
}
</script>

<template>
  <div class="space-y-8">
    <NuxtLink
      to="/admin/materias"
      class="inline-flex items-center gap-2 text-label text-brand-text focus-visible:outline-2 focus-visible:outline-focus"
    >
      <BaseIcono
        nombre="volver"
        tamano="sm"
      />
      Todas las materias
    </NuxtLink>

    <PanelEncabezadoPagina
      :titulo="materia!.nombre"
      :descripcion="materia!.descripcion"
    >
      <UButton
        label="Nueva clase"
        :leading-icon="ICONOS.mas"
        :to="`/admin/materias/${slug}/clases/nueva`"
      />
    </PanelEncabezadoPagina>

    <PanelUnidades
      :materia="materia!"
      :clases="lista"
      @cambio="unidadesCambiaron"
    />

    <ComunEstadoVacio
      v-if="lista.length === 0"
      icono="presentacion"
      titulo="Esta materia aún no tiene clases"
      descripcion="Sube la primera presentación. Queda como borrador hasta que la publiques."
    >
      <UButton
        label="Subir la primera clase"
        :leading-icon="ICONOS.subir"
        :to="`/admin/materias/${slug}/clases/nueva`"
      />
    </ComunEstadoVacio>

    <ul
      v-else
      class="flex flex-col gap-3"
    >
      <li
        v-for="clase in lista"
        :key="clase.numero"
        class="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-hairline bg-surface-card p-4 shadow-card"
      >
        <span
          class="flex size-10 shrink-0 items-center justify-center rounded-full text-label"
          :class="[CLASES_MATERIA[materia!.color].fondo, CLASES_MATERIA[materia!.color].texto]"
        >
          {{ String(clase.numero).padStart(2, '0') }}
        </span>

        <div class="min-w-0 flex-1 basis-48">
          <NuxtLink
            :to="`/admin/materias/${slug}/clases/${clase.numero}`"
            class="block truncate text-subtitle text-ink hover:underline focus-visible:outline-2 focus-visible:outline-focus"
          >
            {{ clase.titulo }}
          </NuxtLink>
          <p class="text-small text-ink-muted">
            {{ fechaCorta(clase.fecha) }}<template v-if="clase.unidad">
              · {{ clase.unidad }}
            </template>
          </p>
        </div>

        <ComunEtiquetaEstado :estado="clase.estado" />

        <div class="flex items-center gap-1">
          <UButton
            :label="clase.estado === 'publicada' ? 'Pasar a borrador' : 'Publicar'"
            :icon="clase.estado === 'publicada' ? ICONOS.borrador : ICONOS.publicar"
            color="neutral"
            variant="ghost"
            size="sm"
            @click="cambiarEstado(clase)"
          />
          <UButton
            v-if="clase.estado === 'publicada'"
            :to="`/p/${clase.materia}/${clase.numero}/`"
            external
            target="_blank"
            :icon="ICONOS.externo"
            color="neutral"
            variant="ghost"
            :aria-label="`Abrir ${clase.titulo} en el sitio`"
          />
          <UButton
            :to="`/admin/materias/${slug}/clases/${clase.numero}`"
            :icon="ICONOS.editar"
            color="neutral"
            variant="ghost"
            :aria-label="`Editar ${clase.titulo}`"
          />
          <UButton
            :icon="ICONOS.borrar"
            color="error"
            variant="ghost"
            :aria-label="`Borrar ${clase.titulo}`"
            @click="borrando = clase"
          />
        </div>
      </li>
    </ul>

    <PanelConfirmarBorrado
      :open="!!borrando"
      :titulo="`¿Borrar «${borrando?.titulo ?? ''}»?`"
      detalle="Se borra la presentación y su archivo. No se puede deshacer."
      :cargando="confirmando"
      @update:open="v => { if (!v) borrando = undefined }"
      @confirmar="borrar"
    />
  </div>
</template>
