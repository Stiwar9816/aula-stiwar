<script setup lang="ts">
definePageMeta({ layout: 'panel' })
useSeoMeta({ title: 'Ponencias', robots: 'noindex' })

const { manejarError, avisar } = useAdminApi()
const { data, refresh } = await useAdminFetch<Ponencia[]>('/api/admin/ponencias')
const lista = computed(() => data.value ?? [])

const borrando = ref<Ponencia>()
const confirmando = ref(false)

async function cambiarEstado(p: Ponencia) {
  const nuevo = p.estado === 'publicada' ? 'borrador' : 'publicada'
  try {
    await $fetch(`/api/admin/ponencias/${p.slug}`, { method: 'PUT', body: { estado: nuevo } })
    await refresh()
    avisar(nuevo === 'publicada' ? 'Ponencia publicada' : 'Ponencia pasada a borrador')
  } catch (e) {
    await manejarError(e)
  }
}

async function borrar() {
  if (!borrando.value) return
  confirmando.value = true
  try {
    await $fetch(`/api/admin/ponencias/${borrando.value.slug}`, { method: 'DELETE' })
    borrando.value = undefined
    await refresh()
    avisar('Ponencia borrada')
  } catch (e) {
    await manejarError(e)
  } finally {
    confirmando.value = false
  }
}
</script>

<template>
  <div class="space-y-8">
    <PanelEncabezadoPagina
      titulo="Ponencias"
      descripcion="Las presentaciones de tus charlas, con enlace externo o con archivo HTML."
    >
      <UButton
        label="Nueva ponencia"
        :leading-icon="ICONOS.mas"
        to="/admin/ponencias/nueva"
      />
    </PanelEncabezadoPagina>

    <ComunEstadoVacio
      v-if="lista.length === 0"
      icono="ponencia"
      titulo="Todavía no hay ponencias"
      descripcion="Agrega la primera con el enlace de Slides.com o subiendo su HTML."
    >
      <UButton
        label="Crear la primera ponencia"
        :leading-icon="ICONOS.mas"
        to="/admin/ponencias/nueva"
      />
    </ComunEstadoVacio>

    <ul
      v-else
      class="flex flex-col gap-3"
    >
      <li
        v-for="p in lista"
        :key="p.slug"
        class="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-hairline bg-surface-card p-4 shadow-card"
      >
        <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-tint text-brand-text">
          <BaseIcono nombre="ponencia" />
        </span>

        <div class="min-w-0 flex-1 basis-48">
          <NuxtLink
            :to="`/admin/ponencias/${p.slug}`"
            class="block truncate text-subtitle text-ink hover:underline focus-visible:outline-2 focus-visible:outline-focus"
          >
            {{ p.titulo }}
          </NuxtLink>
          <p class="text-small text-ink-muted">
            {{ [detallePonencia(p), p.tieneHtml ? 'Con HTML' : 'Solo enlace'].filter(Boolean).join(' · ') }}
          </p>
        </div>

        <ComunEtiquetaEstado :estado="p.estado" />

        <div class="flex items-center gap-1">
          <UButton
            :label="p.estado === 'publicada' ? 'Pasar a borrador' : 'Publicar'"
            :icon="p.estado === 'publicada' ? ICONOS.borrador : ICONOS.publicar"
            color="neutral"
            variant="ghost"
            size="sm"
            @click="cambiarEstado(p)"
          />
          <UButton
            v-if="p.estado === 'publicada' && rutaPonencia(p)"
            :to="rutaPonencia(p)!.href"
            external
            target="_blank"
            :icon="ICONOS.externo"
            color="neutral"
            variant="ghost"
            :aria-label="`Abrir ${p.titulo}`"
          />
          <UButton
            :to="`/admin/ponencias/${p.slug}`"
            :icon="ICONOS.editar"
            color="neutral"
            variant="ghost"
            :aria-label="`Editar ${p.titulo}`"
          />
          <UButton
            :icon="ICONOS.borrar"
            color="error"
            variant="ghost"
            :aria-label="`Borrar ${p.titulo}`"
            @click="borrando = p"
          />
        </div>
      </li>
    </ul>

    <PanelConfirmarBorrado
      :open="!!borrando"
      :titulo="`¿Borrar «${borrando?.titulo ?? ''}»?`"
      detalle="Se borra la ponencia y su archivo HTML, si lo tiene. No se puede deshacer."
      :cargando="confirmando"
      @update:open="v => { if (!v) borrando = undefined }"
      @confirmar="borrar"
    />
  </div>
</template>
