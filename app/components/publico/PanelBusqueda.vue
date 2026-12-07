<script setup lang="ts">
import type { ResultadoBusqueda, TipoResultado } from '#shared/utils/busqueda'

const props = withDefaults(defineProps<{ inicial?: string, autoenfocar?: boolean }>(), { inicial: '', autoenfocar: true })
const emit = defineEmits<{ elegido: [], consulta: [q: string] }>()

const q = ref(props.inicial)
const resultados = ref<ResultadoBusqueda[]>([])
const cargando = ref(false)
const fallo = ref(false)
const activo = ref(0)
const lista = ref<HTMLElement>()

const ROTULOS: Record<TipoResultado, { titulo: string, icono: NombreIcono }> = {
  clase: { titulo: 'Clases', icono: 'presentacion' },
  materia: { titulo: 'Materias', icono: 'materia' },
  ponencia: { titulo: 'Ponencias', icono: 'ponencia' },
  material: { titulo: 'Materiales', icono: 'adjunto' }
}

// Los resultados llegan ordenados por relevancia; para mostrarlos se agrupan por tipo, y el teclado recorre ese mismo orden.
const grupos = computed(() => (Object.keys(ROTULOS) as TipoResultado[])
  .map(tipo => ({ tipo, items: resultados.value.filter(r => r.tipo === tipo) }))
  .filter(g => g.items.length))
const planos = computed(() => grupos.value.flatMap(g => g.items))
const indiceDe = (r: ResultadoBusqueda) => planos.value.indexOf(r)

const hayConsulta = computed(() => q.value.trim().length >= 2)
let ultima = 0
let temporizador: ReturnType<typeof setTimeout> | undefined

async function consultar() {
  const texto = q.value.trim()
  emit('consulta', texto)
  if (texto.length < 2) {
    resultados.value = []
    cargando.value = false
    return
  }
  const turno = ++ultima
  cargando.value = true
  fallo.value = false
  try {
    const r = await $fetch<{ resultados: ResultadoBusqueda[] }>('/api/buscar', { query: { q: texto } })
    if (turno !== ultima) return
    resultados.value = r.resultados
    activo.value = 0
  } catch {
    if (turno === ultima) fallo.value = true
  } finally {
    if (turno === ultima) cargando.value = false
  }
}

watch(q, () => {
  clearTimeout(temporizador)
  temporizador = setTimeout(consultar, 180)
})
onBeforeUnmount(() => clearTimeout(temporizador))
onMounted(() => {
  if (hayConsulta.value) void consultar()
})

function mover(delta: number) {
  if (!planos.value.length) return
  activo.value = (activo.value + delta + planos.value.length) % planos.value.length
  lista.value?.querySelector(`[data-i="${activo.value}"]`)?.scrollIntoView({ block: 'nearest' })
}
function abrirActivo() {
  (lista.value?.querySelector(`[data-i="${activo.value}"]`) as HTMLElement | null)?.click()
}
</script>

<template>
  <div>
    <UInput
      v-model="q"
      class="w-full"
      size="xl"
      :icon="ICONOS.buscar"
      :autofocus="autoenfocar"
      placeholder="Busca una clase, un tema o un material"
      aria-label="Buscar en el sitio"
      autocomplete="off"
      enterkeyhint="search"
      :loading="cargando"
      @keydown.down.prevent="mover(1)"
      @keydown.up.prevent="mover(-1)"
      @keydown.enter.prevent="abrirActivo"
    />

    <div
      ref="lista"
      class="mt-4 max-h-[60vh] overflow-y-auto"
      aria-live="polite"
    >
      <p
        v-if="!hayConsulta"
        class="px-1 py-6 text-center text-body text-ink-muted"
      >
        Escribe al menos dos letras. Puedes buscar por tema, materia o nombre de archivo.
      </p>
      <p
        v-else-if="fallo"
        class="px-1 py-6 text-center text-body text-error"
      >
        La búsqueda no respondió. Inténtalo de nuevo en unos segundos.
      </p>
      <p
        v-else-if="!cargando && !planos.length"
        class="px-1 py-6 text-center text-body text-ink-muted"
      >
        No hay resultados para «{{ q.trim() }}». Prueba con otra palabra o con menos letras.
      </p>

      <section
        v-for="g in grupos"
        :key="g.tipo"
        class="mt-2 first:mt-0"
      >
        <h3 class="px-2 pb-1 text-eyebrow uppercase text-ink-subtle">
          {{ ROTULOS[g.tipo].titulo }}
        </h3>
        <ul>
          <li
            v-for="r in g.items"
            :key="r.href"
          >
            <component
              :is="r.tipo === 'materia' ? 'NuxtLink' : 'a'"
              v-bind="r.tipo === 'materia' ? { to: r.href } : { href: r.href, ...(r.externa ? { target: '_blank', rel: 'noopener noreferrer' } : {}) }"
              :data-i="indiceDe(r)"
              class="flex items-center gap-3 rounded-md px-2 py-2.5 transition focus-visible:outline-2 focus-visible:outline-focus"
              :class="indiceDe(r) === activo ? 'bg-surface-tint' : 'hover:bg-surface-tint'"
              @mouseenter="activo = indiceDe(r)"
              @click="emit('elegido')"
            >
              <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-tint text-brand-text">
                <BaseIcono
                  :nombre="ROTULOS[r.tipo].icono"
                  tamano="sm"
                />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-label text-ink">{{ r.titulo }}</span>
                <span class="block truncate text-small text-ink-muted">{{ r.detalle }}</span>
              </span>
              <BaseIcono
                :nombre="r.externa ? 'externo' : r.tipo === 'material' ? 'descargar' : 'flecha'"
                tamano="sm"
                class="shrink-0 text-ink-subtle"
              />
            </component>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
