<script setup lang="ts">
definePageMeta({ layout: 'panel' })
useSeoMeta({ title: 'Materias', robots: 'noindex' })

const { manejarError, avisar } = useAdminApi()
const { data: materias, refresh } = await useAdminFetch<MateriaConCuentas[]>('/api/admin/materias')
const lista = computed(() => materias.value ?? [])

const formulario = ref<{ abierto: boolean, materia?: Materia }>({ abierto: false })
const borrando = ref<MateriaConCuentas>()
const confirmando = ref(false)
const ocupado = ref(false)

function nueva() {
  formulario.value = { abierto: true, materia: undefined }
}
function editar(materia: Materia) {
  formulario.value = { abierto: true, materia }
}
async function guardado() {
  const creada = !formulario.value.materia
  formulario.value.abierto = false
  await refresh()
  avisar(creada ? 'Materia creada' : 'Cambios guardados')
}

async function mover(indice: number, salto: -1 | 1) {
  const slugs = lista.value.map(m => m.slug)
  const destino = indice + salto
  if (destino < 0 || destino >= slugs.length) return
  ;[slugs[indice], slugs[destino]] = [slugs[destino]!, slugs[indice]!]
  ocupado.value = true
  try {
    await $fetch('/api/admin/materias/orden', { method: 'PUT', body: { slugs } })
    await refresh()
  } catch (e) {
    await manejarError(e)
  } finally {
    ocupado.value = false
  }
}

async function borrar() {
  if (!borrando.value) return
  confirmando.value = true
  try {
    const { clasesBorradas } = await $fetch<{ clasesBorradas: number }>(`/api/admin/materias/${borrando.value.slug}`, { method: 'DELETE' })
    avisar(clasesBorradas ? `Materia borrada, con ${clasesBorradas} ${clasesBorradas === 1 ? 'clase' : 'clases'}` : 'Materia borrada')
    borrando.value = undefined
    await refresh()
  } catch (e) {
    await manejarError(e)
  } finally {
    confirmando.value = false
  }
}
const textoBorrado = computed(() => {
  const m = borrando.value
  if (!m) return ''
  const total = m.publicadas + m.borradores
  return total
    ? `Se borrarán también sus ${total} ${total === 1 ? 'clase' : 'clases'} (${m.publicadas} publicadas y ${m.borradores} en borrador). No se puede deshacer.`
    : 'No tiene clases. No se puede deshacer.'
})
</script>

<template>
  <div class="space-y-8">
    <PanelEncabezadoPagina
      titulo="Materias"
      descripcion="El orden de esta lista es el orden en que se ven en el sitio."
    >
      <UButton
        label="Nueva materia"
        :leading-icon="ICONOS.mas"
        @click="nueva"
      />
    </PanelEncabezadoPagina>

    <ComunEstadoVacio
      v-if="lista.length === 0"
      icono="materia"
      titulo="Todavía no hay materias"
      descripcion="Crea la primera y después sube sus presentaciones."
    />

    <ul
      v-else
      class="flex flex-col gap-3"
    >
      <li
        v-for="(materia, i) in lista"
        :key="materia.slug"
        class="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-hairline bg-surface-card p-4 shadow-card"
      >
        <span
          class="flex size-11 shrink-0 items-center justify-center rounded-full"
          :class="[CLASES_MATERIA[materia.color].fondo, CLASES_MATERIA[materia.color].texto]"
        >
          <BaseIcono :nombre="materia.icono" />
        </span>

        <div class="min-w-0 flex-1 basis-48">
          <NuxtLink
            :to="`/admin/materias/${materia.slug}`"
            class="block truncate text-subtitle text-ink hover:underline focus-visible:outline-2 focus-visible:outline-focus"
          >
            {{ materia.nombre }}
          </NuxtLink>
          <p class="text-small text-ink-muted">
            {{ materia.publicadas }} {{ materia.publicadas === 1 ? 'publicada' : 'publicadas' }}
            · {{ materia.borradores }} {{ materia.borradores === 1 ? 'borrador' : 'borradores' }}
          </p>
        </div>

        <div class="flex items-center gap-1">
          <UButton
            :icon="ICONOS.arriba"
            color="neutral"
            variant="ghost"
            :aria-label="`Subir ${materia.nombre}`"
            :disabled="i === 0 || ocupado"
            @click="mover(i, -1)"
          />
          <UButton
            :icon="ICONOS.abajo"
            color="neutral"
            variant="ghost"
            :aria-label="`Bajar ${materia.nombre}`"
            :disabled="i === lista.length - 1 || ocupado"
            @click="mover(i, 1)"
          />
          <UButton
            :icon="ICONOS.editar"
            color="neutral"
            variant="ghost"
            :aria-label="`Editar ${materia.nombre}`"
            @click="editar(materia)"
          />
          <UButton
            :icon="ICONOS.borrar"
            color="error"
            variant="ghost"
            :aria-label="`Borrar ${materia.nombre}`"
            @click="borrando = materia"
          />
        </div>
      </li>
    </ul>

    <UModal
      v-model:open="formulario.abierto"
      :title="formulario.materia ? 'Editar materia' : 'Nueva materia'"
    >
      <template #body>
        <PanelFormularioMateria
          :key="formulario.materia?.slug ?? 'nueva'"
          :materia="formulario.materia"
          @guardado="guardado"
        />
      </template>
    </UModal>

    <PanelConfirmarBorrado
      :open="!!borrando"
      :titulo="`¿Borrar «${borrando?.nombre ?? ''}»?`"
      :detalle="textoBorrado"
      :cargando="confirmando"
      @update:open="v => { if (!v) borrando = undefined }"
      @confirmar="borrar"
    />
  </div>
</template>
