<script setup lang="ts">
const props = defineProps<{
  materia: Materia
  /** La clase que se edita, con su HTML guardado. Sin ella, es una clase nueva. */
  clase?: Presentacion & { html: string }
  /** Las unidades que ya usa la materia, para sugerirlas al escribir. */
  unidades?: string[]
}>()
const emit = defineEmits<{ guardado: [] }>()

const { manejarError, avisar } = useAdminApi()
const miniaturas = useMiniaturas()

const hoy = () => new Date().toLocaleDateString('en-CA')
const estado = reactive({
  titulo: props.clase?.titulo ?? '',
  resumen: props.clase?.resumen ?? '',
  fecha: props.clase?.fecha ?? hoy(),
  unidad: props.clase?.unidad ?? '',
  videos: (props.clase?.videos ?? []).map(v => ({ ...v })),
  publicada: props.clase ? props.clase.estado === 'publicada' : false
})
const archivo = ref<File | null>(null)
const htmlNuevo = ref('')
const errorArchivo = ref('')
const enviando = ref(false)
const regenerando = ref(false)
const tieneMiniatura = ref(props.clase?.tieneMiniatura ?? false)

async function regenerar() {
  if (!props.clase) return
  regenerando.value = true
  const r = await miniaturas.guardarClase(props.clase.materia, props.clase.numero, vistaPrevia.value, estado.titulo)
  regenerando.value = false
  tieneMiniatura.value = r.estado !== 'fallo' || tieneMiniatura.value
  if (r.estado === 'dibujada') avisar('Miniatura actualizada')
  else if (r.estado === 'respaldo') avisar(`Se guardó una portada con el título: la presentación no se pudo dibujar porque ${r.motivo}`)
  else await manejarError(new Error(`No se pudo crear la miniatura: ${r.motivo}`))
}

watch(archivo, async (f) => {
  errorArchivo.value = ''
  htmlNuevo.value = f ? await f.text() : ''
})
const vistaPrevia = computed(() => htmlNuevo.value || props.clase?.html || '')
const pesoActual = computed(() => props.clase ? new Blob([props.clase.html]).size : undefined)

// Las unidades de la materia más las que ya usa alguna clase; al agregar una nueva, queda disponible al instante.
const opcionesUnidad = ref([...new Set([...(props.materia.unidades ?? []), ...(props.unidades ?? []), ...(props.clase?.unidad ? [props.clase.unidad] : [])])])
const SIN_UNIDAD = '__sin_unidad__'
const itemsUnidad = computed(() => [{ label: 'Sin unidad', value: SIN_UNIDAD }, ...opcionesUnidad.value.map(u => ({ label: u, value: u }))])
const unidadElegida = computed({
  get: () => estado.unidad || SIN_UNIDAD,
  set: (v: string) => {
    estado.unidad = v === SIN_UNIDAD ? '' : v
  }
})
const unidadNueva = ref('')
const agregandoUnidad = ref(false)

async function agregarUnidad() {
  const nombre = unidadNueva.value.trim()
  if (!nombre) return
  const existente = opcionesUnidad.value.find(u => u.toLowerCase() === nombre.toLowerCase())
  if (!existente) {
    agregandoUnidad.value = true
    try {
      // Se guarda en la materia para que también aparezca al crear las demás clases.
      await $fetch(`/api/admin/materias/${props.materia.slug}`, { method: 'PUT', body: { unidades: [...opcionesUnidad.value, nombre] } })
      opcionesUnidad.value.push(nombre)
    } catch (e) {
      await manejarError(e)
      return
    } finally {
      agregandoUnidad.value = false
    }
  }
  estado.unidad = existente ?? nombre
  unidadNueva.value = ''
}

const agregarVideo = () => estado.videos.push({ titulo: '', url: '' })
const quitarVideo = (i: number) => estado.videos.splice(i, 1)

async function guardar() {
  errorArchivo.value = ''
  if (!props.clase && !archivo.value) {
    errorArchivo.value = 'Sube el archivo HTML de la presentación.'
    return
  }
  const cuerpo = new FormData()
  cuerpo.append('titulo', estado.titulo)
  cuerpo.append('resumen', estado.resumen)
  cuerpo.append('fecha', estado.fecha)
  cuerpo.append('estado', estado.publicada ? 'publicada' : 'borrador')
  cuerpo.append('unidad', estado.unidad)
  // Las filas sin enlace se ignoran: son las que se agregaron y no se llenaron.
  cuerpo.append('videos', JSON.stringify(estado.videos.filter(v => v.url.trim())))
  if (archivo.value) cuerpo.append('archivo', archivo.value)

  enviando.value = true
  try {
    let numero: number
    if (props.clase) {
      await $fetch(`/api/admin/clases/${props.clase.materia}/${props.clase.numero}`, { method: 'PUT', body: cuerpo })
      numero = props.clase.numero
    } else {
      cuerpo.append('materia', props.materia.slug)
      numero = (await $fetch<Presentacion>('/api/admin/clases', { method: 'POST', body: cuerpo })).numero
    }
    // Un HTML nuevo (o una clase que aún no tiene miniatura) pide otra. Si falla, la clase queda guardada igual.
    if (archivo.value || !tieneMiniatura.value) await miniaturas.guardarClase(props.materia.slug, numero, vistaPrevia.value, estado.titulo)
    emit('guardado')
  } catch (e) {
    await manejarError(e)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <UForm
    :state="estado"
    class="grid gap-8 lg:grid-cols-2"
    @submit="guardar"
  >
    <div class="space-y-5">
      <UFormField
        label="Título"
        name="titulo"
        required
      >
        <UInput
          v-model="estado.titulo"
          class="w-full"
          placeholder="Recursión y pila de llamadas"
          maxlength="120"
          required
        />
      </UFormField>

      <UFormField
        label="Resumen"
        name="resumen"
        help="Una frase que diga de qué trata la clase."
      >
        <UTextarea
          v-model="estado.resumen"
          class="w-full"
          :rows="3"
          maxlength="280"
        />
      </UFormField>

      <UFormField
        label="Fecha de la clase"
        name="fecha"
        required
      >
        <UInput
          v-model="estado.fecha"
          type="date"
          required
        />
      </UFormField>

      <UFormField
        label="Unidad"
        name="unidad"
        help="Opcional. Las clases de la misma unidad se muestran juntas, en un acordeón."
      >
        <USelect
          v-model="unidadElegida"
          :items="itemsUnidad"
          class="w-full"
        />
        <div class="mt-2 flex items-center gap-2">
          <UInput
            v-model="unidadNueva"
            class="min-w-0 flex-1"
            placeholder="¿No está? Escribe una unidad nueva"
            maxlength="80"
            aria-label="Nombre de una unidad nueva"
            @keydown.enter.prevent="agregarUnidad"
          />
          <UButton
            label="Agregar"
            color="neutral"
            variant="outline"
            :leading-icon="ICONOS.mas"
            :loading="agregandoUnidad"
            @click="agregarUnidad"
          />
        </div>
      </UFormField>

      <UFormField
        label="Videos"
        name="videos"
        :help="`Pega enlaces de YouTube, Vimeo o Google Drive para verlos dentro del sitio. Otros enlaces, como un cuaderno de NotebookLM, se abren en otra pestaña. Hasta ${MAX_VIDEOS_POR_CLASE}.`"
      >
        <div class="space-y-3">
          <div
            v-for="(v, i) in estado.videos"
            :key="i"
            class="flex items-start gap-2 rounded-lg border border-hairline p-3"
          >
            <div class="grid min-w-0 flex-1 gap-2">
              <UInput
                v-model="v.titulo"
                class="w-full"
                placeholder="Título (opcional)"
                maxlength="120"
                :aria-label="`Título del video ${i + 1}`"
              />
              <UInput
                v-model="v.url"
                type="url"
                class="w-full"
                placeholder="https://youtu.be/..."
                maxlength="500"
                :aria-label="`Enlace del video ${i + 1}`"
              />
            </div>
            <UButton
              :icon="ICONOS.borrar"
              color="neutral"
              variant="ghost"
              :aria-label="`Quitar el video ${i + 1}`"
              @click="quitarVideo(i)"
            />
          </div>
          <UButton
            v-if="estado.videos.length < MAX_VIDEOS_POR_CLASE"
            label="Agregar un video"
            :leading-icon="ICONOS.mas"
            color="neutral"
            variant="outline"
            size="sm"
            @click="agregarVideo"
          />
        </div>
      </UFormField>

      <UFormField
        label="Presentación"
        name="archivo"
      >
        <PanelSubidaHtml
          v-model="archivo"
          :peso-actual="pesoActual"
        />
        <p
          v-if="errorArchivo"
          class="mt-2 text-small text-error"
          role="alert"
        >
          {{ errorArchivo }}
        </p>
      </UFormField>

      <USwitch
        v-model="estado.publicada"
        label="Publicada"
        description="Si está apagada, queda como borrador y los estudiantes no la ven."
      />

      <div class="flex justify-end gap-3">
        <UButton
          label="Cancelar"
          color="neutral"
          variant="outline"
          :to="`/admin/materias/${materia.slug}`"
        />
        <UButton
          type="submit"
          :label="clase ? 'Guardar cambios' : 'Crear clase'"
          :loading="enviando"
        />
      </div>
    </div>

    <div>
      <h2 class="mb-3 text-label text-ink">
        Vista previa
      </h2>
      <PanelVistaPrevia :html="vistaPrevia" />
      <div
        v-if="clase"
        class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-hairline bg-surface-card px-4 py-3"
      >
        <p class="text-small text-ink-muted">
          {{ tieneMiniatura ? 'Miniatura guardada: es la imagen que ven los estudiantes y la que sale al compartir el enlace.' : 'Esta clase aún no tiene miniatura guardada.' }}
        </p>
        <UButton
          :label="tieneMiniatura ? 'Regenerar' : 'Generar miniatura'"
          :leading-icon="ICONOS.actualizar"
          color="neutral"
          variant="outline"
          size="sm"
          :loading="regenerando"
          @click="regenerar"
        />
      </div>
    </div>
  </UForm>
</template>
