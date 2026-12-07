<script setup lang="ts">
const props = defineProps<{
  /** Peso del archivo que ya está guardado, si se está editando. */
  pesoActual?: number
}>()
const archivo = defineModel<File | null>({ default: null })

const entrada = ref<HTMLInputElement>()
const error = ref('')
const arrastrando = ref(false)

const peso = formatoPeso
const avisos = ref<string[]>([])

async function elegir(f: File | undefined) {
  error.value = ''
  avisos.value = []
  if (!f) return
  // Se revisa aquí mismo, con las mismas reglas del servidor, para decir al instante qué falló.
  const r = diagnosticarArchivoHtml(f.name, new Uint8Array(await f.arrayBuffer()))
  if (!r.ok) {
    error.value = r.motivo
    archivo.value = null
    return
  }
  avisos.value = advertenciasHtml(r.texto ?? '')
  archivo.value = f
}
async function alElegir(e: Event) {
  await elegir((e.target as HTMLInputElement).files?.[0])
}
async function alSoltar(e: DragEvent) {
  arrastrando.value = false
  await elegir(e.dataTransfer?.files?.[0])
}
function quitar() {
  archivo.value = null
  error.value = ''
  avisos.value = []
  if (entrada.value) entrada.value.value = ''
}
</script>

<template>
  <div>
    <div
      class="flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-8 text-center transition"
      :class="arrastrando ? 'border-brand bg-surface-tint' : 'border-border-control bg-surface-page'"
      @dragover.prevent="arrastrando = true"
      @dragleave="arrastrando = false"
      @drop.prevent="alSoltar"
    >
      <span class="flex size-12 items-center justify-center rounded-full bg-surface-tint text-brand-text">
        <BaseIcono
          nombre="archivo"
          tamano="lg"
        />
      </span>

      <template v-if="archivo">
        <p class="text-label text-ink">
          {{ archivo.name }} · {{ peso(archivo.size) }}
        </p>
        <UButton
          label="Quitar archivo"
          color="neutral"
          variant="outline"
          size="sm"
          @click="quitar"
        />
      </template>
      <template v-else>
        <p class="text-body text-ink-muted">
          Arrastra aquí el archivo .html o
        </p>
        <UButton
          :label="props.pesoActual ? 'Elegir uno nuevo' : 'Elegir archivo'"
          :leading-icon="ICONOS.subir"
          color="neutral"
          variant="outline"
          @click="entrada?.click()"
        />
        <p
          v-if="props.pesoActual"
          class="text-small text-ink-muted"
        >
          Hay un archivo guardado de {{ peso(props.pesoActual) }}. Déjalo así para conservarlo.
        </p>
        <p
          v-else
          class="text-small text-ink-muted"
        >
          Máximo {{ formatoPeso(LIMITE_HTML_BYTES) }}.
        </p>
      </template>

      <input
        ref="entrada"
        type="file"
        accept=".html,.htm,text/html"
        class="sr-only"
        tabindex="-1"
        aria-label="Archivo HTML de la presentación"
        @change="alElegir"
      >
    </div>
    <p
      v-if="error"
      class="mt-2 text-small text-error"
      role="alert"
    >
      {{ error }}
    </p>
    <p
      v-for="aviso in avisos"
      :key="aviso"
      class="mt-2 flex items-start gap-2 text-small text-warning-text"
    >
      <UIcon
        :name="ICONOS.alerta"
        class="mt-0.5 size-4 shrink-0"
      />
      <span>{{ aviso }}</span>
    </p>
  </div>
</template>
