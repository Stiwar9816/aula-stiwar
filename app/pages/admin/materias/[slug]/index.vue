<script setup lang="ts">
definePageMeta({ layout: 'panel', ancho: 'amplio' })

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

// Buscador, filtro por unidad y paginación: con muchas clases no hace falta recorrer toda la lista.
const POR_PAGINA = 10
const busqueda = ref('')
const SIN_FILTRO = '__todas__'
const SIN_UNIDAD = '__sin_unidad__'
const filtroUnidad = ref(SIN_FILTRO)
const pagina = ref(1)

const opcionesFiltro = computed(() => {
  const nombres = [...new Set([...(materia.value?.unidades ?? []), ...lista.value.map(c => c.unidad).filter((u): u is string => !!u)])]
  const items = [{ label: 'Todas las unidades', value: SIN_FILTRO }, ...nombres.map(u => ({ label: u, value: u }))]
  if (lista.value.some(c => !c.unidad)) items.push({ label: 'Sin unidad', value: SIN_UNIDAD })
  return items
})

const filtradas = computed(() => {
  const palabras = normalizar(busqueda.value).split(' ').filter(Boolean)
  return lista.value.filter((c) => {
    if (filtroUnidad.value === SIN_UNIDAD && c.unidad) return false
    if (filtroUnidad.value !== SIN_FILTRO && filtroUnidad.value !== SIN_UNIDAD && c.unidad !== filtroUnidad.value) return false
    const texto = normalizar(`${c.numero} ${c.titulo} ${c.unidad ?? ''}`)
    return palabras.every(p => texto.includes(p))
  })
})

const totalPaginas = computed(() => Math.max(1, Math.ceil(filtradas.value.length / POR_PAGINA)))
const visibles = computed(() => {
  const desde = (Math.min(pagina.value, totalPaginas.value) - 1) * POR_PAGINA
  return filtradas.value.slice(desde, desde + POR_PAGINA)
})
watch([busqueda, filtroUnidad], () => {
  pagina.value = 1
})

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

    <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div class="lg:sticky lg:top-6">
        <PanelUnidades
          :materia="materia!"
          :clases="lista"
          @cambio="unidadesCambiaron"
        />
      </div>

      <div class="min-w-0 space-y-4">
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

        <template v-if="lista.length">
          <div class="flex flex-wrap items-center gap-3">
            <UInput
              v-model="busqueda"
              :leading-icon="ICONOS.buscar"
              placeholder="Buscar por título, número o unidad"
              class="min-w-48 flex-1"
              aria-label="Buscar clases"
            />
            <USelect
              v-if="opcionesFiltro.length > 2"
              v-model="filtroUnidad"
              :items="opcionesFiltro"
              class="w-full sm:w-64"
              aria-label="Filtrar por unidad"
            />
          </div>

          <p
            class="text-small text-ink-muted"
            aria-live="polite"
          >
            {{ filtradas.length === lista.length ? `${lista.length} clases` : `${filtradas.length} de ${lista.length} clases` }}
          </p>

          <ul
            v-if="visibles.length"
            class="flex flex-col gap-3"
          >
            <li
              v-for="clase in visibles"
              :key="clase.numero"
              class="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-hairline bg-surface-card p-4 shadow-card"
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

          <p
            v-if="!visibles.length"
            class="rounded-lg border border-dashed border-hairline p-6 text-center text-ink-muted"
          >
            Ninguna clase coincide con la búsqueda.
          </p>

          <div
            v-if="totalPaginas > 1"
            class="flex justify-center"
          >
            <UPagination
              v-model:page="pagina"
              :total="filtradas.length"
              :items-per-page="POR_PAGINA"
            />
          </div>
        </template>
      </div>
    </div>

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
