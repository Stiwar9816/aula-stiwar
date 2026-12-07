<script setup lang="ts">
definePageMeta({ layout: 'panel' })
useSeoMeta({ title: 'Mantenimiento', robots: 'noindex' })

interface Estado {
  totales: { materias: number, clases: number, ponencias: number, adjuntos: number, adjuntosBytes: number }
  sinMiniatura: { clases: Array<{ materia: string, numero: number, titulo: string }>, ponencias: Array<{ slug: string, titulo: string }> }
}

const { avisar, manejarError } = useAdminApi()
const miniaturas = useMiniaturas()
const { data, refresh } = await useAdminFetch<Estado>('/api/admin/mantenimiento')

const faltan = computed(() => (data.value?.sinMiniatura.clases.length ?? 0) + (data.value?.sinMiniatura.ponencias.length ?? 0))

// Última copia que se bajó desde este navegador: solo un recordatorio, no se guarda en el servidor.
const ultimaCopia = ref('')
onMounted(() => {
  try {
    ultimaCopia.value = localStorage.getItem('aula:ultima-copia') ?? ''
  } catch { /* sin almacenamiento: no pasa nada */ }
})
function copiaDescargada() {
  const hoy = new Date().toISOString()
  ultimaCopia.value = hoy
  try {
    localStorage.setItem('aula:ultima-copia', hoy)
  } catch { /* igual */ }
}
const textoUltimaCopia = computed(() => ultimaCopia.value
  ? `La última que bajaste desde este navegador fue el ${fechaCorta(ultimaCopia.value.slice(0, 10))}.`
  : 'Desde este navegador todavía no has bajado ninguna.')

const generando = ref(false)
const hechas = ref(0)
const fallidas = ref<string[]>([])
const conRespaldo = ref<string[]>([])
const total = ref(0)

function anotar(nombre: string, r: { estado: string, motivo: string }) {
  if (r.estado === 'fallo') fallidas.value.push(`${nombre} — ${r.motivo}`)
  else if (r.estado === 'respaldo') conRespaldo.value.push(`${nombre} — ${r.motivo}`)
}

async function generarFaltantes() {
  if (!data.value) return
  generando.value = true
  hechas.value = 0
  fallidas.value = []
  conRespaldo.value = []
  const clases = [...data.value.sinMiniatura.clases]
  const pons = [...data.value.sinMiniatura.ponencias]
  total.value = clases.length + pons.length
  try {
    for (const c of clases) {
      const { html } = await $fetch<{ html: string }>(`/api/admin/clases/${c.materia}/${c.numero}`)
      anotar(`Clase ${c.numero}: ${c.titulo}`, await miniaturas.guardarClase(c.materia, c.numero, html, c.titulo))
      hechas.value++
    }
    for (const p of pons) {
      const { html } = await $fetch<{ html?: string }>(`/api/admin/ponencias/${p.slug}`)
      if (html) anotar(`Ponencia: ${p.titulo}`, await miniaturas.guardarPonencia(p.slug, html, p.titulo))
      else fallidas.value.push(`Ponencia: ${p.titulo} — no tiene archivo HTML guardado`)
      hechas.value++
    }
    await refresh()
    if (!fallidas.value.length && !conRespaldo.value.length) avisar('Miniaturas generadas')
  } catch (e) {
    await manejarError(e)
  } finally {
    generando.value = false
  }
}
</script>

<template>
  <div class="space-y-10">
    <PanelEncabezadoPagina
      titulo="Mantenimiento"
      descripcion="Copias de seguridad y miniaturas de las presentaciones."
    />

    <section
      aria-labelledby="titulo-copia"
      class="rounded-lg border border-hairline bg-surface-card p-6 shadow-card"
    >
      <h2
        id="titulo-copia"
        class="text-title-3 text-ink"
      >
        Copia de seguridad
      </h2>
      <p class="mt-2 max-w-2xl text-body text-ink-muted">
        Un ZIP con las materias, las clases (también los borradores), las ponencias y todos los archivos adjuntos. Las presentaciones van como archivos .html que se abren con doble clic. Conviene bajar una de vez en cuando, sobre todo antes de cambiar algo grande.
      </p>

      <dl
        v-if="data"
        class="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4"
      >
        <div
          v-for="d in [
            { e: 'Materias', v: data.totales.materias },
            { e: 'Clases', v: data.totales.clases },
            { e: 'Ponencias', v: data.totales.ponencias },
            { e: `Archivos (${formatoPeso(data.totales.adjuntosBytes)})`, v: data.totales.adjuntos }
          ]"
          :key="d.e"
          class="rounded-md bg-surface-page px-4 py-3"
        >
          <dt class="text-small text-ink-muted">
            {{ d.e }}
          </dt>
          <dd class="text-title-2 text-ink">
            {{ d.v }}
          </dd>
        </div>
      </dl>

      <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <UButton
          label="Descargar copia"
          :leading-icon="ICONOS.copia"
          to="/api/admin/copia"
          external
          download
          @click="copiaDescargada"
        />
        <p class="text-small text-ink-muted">
          {{ textoUltimaCopia }}
        </p>
      </div>

      <details class="mt-6 text-body text-ink-muted">
        <summary class="cursor-pointer text-label text-ink focus-visible:outline-2 focus-visible:outline-focus">
          Cómo restaurar una copia
        </summary>
        <ol class="mt-3 list-decimal space-y-1 pl-5">
          <li>Abre una terminal en la carpeta del proyecto, donde está el archivo <code>.env</code> con <code>DATABASE_URL</code>.</li>
          <li>Ejecuta <code>pnpm db:restaurar ruta/de/la-copia.zip</code>.</li>
          <li>Se crean o actualizan las materias, clases, ponencias y archivos de la copia. Lo que esté hoy en el sitio y no esté en la copia no se borra.</li>
          <li>Después genera las miniaturas que falten desde aquí abajo.</li>
        </ol>
      </details>
    </section>

    <section
      aria-labelledby="titulo-miniaturas"
      class="rounded-lg border border-hairline bg-surface-card p-6 shadow-card"
    >
      <h2
        id="titulo-miniaturas"
        class="text-title-3 text-ink"
      >
        Miniaturas
      </h2>
      <p class="mt-2 max-w-2xl text-body text-ink-muted">
        Cada presentación se dibuja una vez, se guarda como imagen y esa imagen es la que se ve en las tarjetas y al compartir el enlace. Se generan solas al guardar; aquí se completan las que falten (por ejemplo, las clases que subiste antes).
      </p>

      <p
        v-if="data"
        class="mt-4 text-label text-ink"
      >
        {{ faltan === 0 ? 'Todas las presentaciones tienen miniatura.' : faltan === 1 ? 'Falta 1 miniatura.' : `Faltan ${faltan} miniaturas.` }}
      </p>

      <UProgress
        v-if="generando"
        class="mt-4 max-w-md"
        :model-value="hechas"
        :max="total"
      />
      <p
        v-if="generando"
        class="mt-2 text-small text-ink-muted"
        role="status"
      >
        Dibujando {{ hechas + 1 }} de {{ total }}. Deja esta página abierta.
      </p>

      <ul
        v-if="fallidas.length"
        class="mt-4 space-y-1"
        role="alert"
      >
        <li
          v-for="f in fallidas"
          :key="f"
          class="text-small text-error"
        >
          No se pudo crear la miniatura de {{ f }}.
        </li>
      </ul>
      <div
        v-if="conRespaldo.length"
        class="mt-4"
        role="status"
      >
        <p class="text-small text-ink">
          Estas clases no se dejaron dibujar y quedaron con una portada con su título:
        </p>
        <ul class="mt-1 space-y-1">
          <li
            v-for="f in conRespaldo"
            :key="f"
            class="text-small text-ink-muted"
          >
            {{ f }}
          </li>
        </ul>
      </div>

      <UButton
        v-if="faltan > 0"
        class="mt-5"
        label="Generar las que faltan"
        :leading-icon="ICONOS.imagen"
        :loading="generando"
        @click="generarFaltantes"
      />
    </section>
  </div>
</template>
