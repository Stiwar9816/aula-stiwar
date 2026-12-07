<script setup lang="ts">
const props = defineProps<{
  /** La ponencia que se edita, con su HTML guardado (si tiene). Sin ella, es una ponencia nueva. */
  ponencia?: Ponencia & { html?: string }
}>()
const emit = defineEmits<{ guardado: [] }>()

const { manejarError, avisar, mensajeDe } = useAdminApi()
const miniaturas = useMiniaturas()

const form = ref({
  titulo: props.ponencia?.titulo ?? '',
  slug: '',
  resumen: props.ponencia?.resumen ?? '',
  evento: props.ponencia?.evento ?? '',
  lugar: props.ponencia?.lugar ?? '',
  anio: props.ponencia?.anio ? String(props.ponencia.anio) : '',
  fecha: props.ponencia?.fecha ?? '',
  enlace: props.ponencia?.enlace ?? '',
  portada: props.ponencia?.portada ?? '',
  publicada: props.ponencia ? props.ponencia.estado === 'publicada' : false,
  quitarHtml: false
})
const archivo = ref<File | null>(null)
const htmlNuevo = ref('')
const errorOrigen = ref('')
const enviando = ref(false)
const trayendo = ref(false)

watch(archivo, async (f) => {
  errorOrigen.value = ''
  htmlNuevo.value = f ? await f.text() : ''
})
const vistaPrevia = computed(() => htmlNuevo.value || (form.value.quitarHtml ? '' : props.ponencia?.html ?? ''))
const pesoActual = computed(() => props.ponencia?.html ? new Blob([props.ponencia.html]).size : undefined)
const identificador = computed(() => slugificar(form.value.titulo))

async function traerDatos() {
  trayendo.value = true
  try {
    const d = await $fetch<{ titulo?: string, resumen?: string, portada?: string }>('/api/admin/datos-enlace', { query: { url: form.value.enlace.trim() } })
    if (d.titulo && !form.value.titulo.trim()) form.value.titulo = d.titulo
    if (d.resumen && !form.value.resumen.trim()) form.value.resumen = d.resumen
    if (d.portada) form.value.portada = d.portada
    avisar('Datos traídos del enlace')
  } catch (e) {
    await manejarError(e)
  } finally {
    trayendo.value = false
  }
}

async function guardar() {
  errorOrigen.value = ''
  const quedaHtml = !!archivo.value || (props.ponencia?.tieneHtml && !form.value.quitarHtml)
  if (!form.value.enlace.trim() && !quedaHtml) {
    errorOrigen.value = 'Agrega el enlace de la presentación o sube su archivo HTML.'
    return
  }
  const cuerpo = new FormData()
  cuerpo.append('titulo', form.value.titulo)
  cuerpo.append('resumen', form.value.resumen)
  cuerpo.append('evento', form.value.evento)
  cuerpo.append('lugar', form.value.lugar)
  cuerpo.append('anio', form.value.anio)
  cuerpo.append('fecha', form.value.fecha)
  cuerpo.append('enlace', form.value.enlace)
  cuerpo.append('portada', form.value.portada)
  cuerpo.append('estado', form.value.publicada ? 'publicada' : 'borrador')
  if (form.value.quitarHtml) cuerpo.append('quitarHtml', 'true')
  if (archivo.value) cuerpo.append('archivo', archivo.value)

  enviando.value = true
  try {
    let slug: string
    if (props.ponencia) {
      await $fetch(`/api/admin/ponencias/${props.ponencia.slug}`, { method: 'PUT', body: cuerpo })
      slug = props.ponencia.slug
    } else {
      if (form.value.slug.trim()) cuerpo.append('slug', form.value.slug.trim())
      slug = (await $fetch<Ponencia>('/api/admin/ponencias', { method: 'POST', body: cuerpo })).slug
    }
    // Con HTML propio, la miniatura sale de la presentación (si falla, la ponencia queda guardada igual).
    if (quedaHtml && vistaPrevia.value && (archivo.value || !props.ponencia?.tieneMiniatura)) {
      await miniaturas.guardarPonencia(slug, vistaPrevia.value, form.value.titulo)
    }
    emit('guardado')
  } catch (e) {
    errorOrigen.value = ''
    await manejarError(e)
    if ((e as { statusCode?: number }).statusCode === 400) errorOrigen.value = mensajeDe(e).includes('presentación') ? mensajeDe(e) : ''
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <UForm
    :state="form"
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
          v-model="form.titulo"
          class="w-full"
          placeholder="Predecir para decidir"
          maxlength="120"
          required
        />
      </UFormField>

      <UFormField
        v-if="!ponencia"
        label="Identificador"
        name="slug"
        :help="`Es la parte final de la dirección. Si lo dejas vacío usa «${identificador || 'el título'}».`"
      >
        <UInput
          v-model="form.slug"
          class="w-full"
          :placeholder="identificador"
          maxlength="60"
        />
      </UFormField>

      <UFormField
        label="Resumen"
        name="resumen"
        help="Una o dos frases que digan de qué trata."
      >
        <UTextarea
          v-model="form.resumen"
          class="w-full"
          :rows="3"
          maxlength="280"
        />
      </UFormField>

      <div class="grid gap-5 sm:grid-cols-2">
        <UFormField
          label="Evento"
          name="evento"
          help="Opcional."
        >
          <UInput
            v-model="form.evento"
            class="w-full"
            maxlength="120"
          />
        </UFormField>
        <UFormField
          label="Lugar"
          name="lugar"
          help="Opcional."
        >
          <UInput
            v-model="form.lugar"
            class="w-full"
            placeholder="Quibdó"
            maxlength="120"
          />
        </UFormField>
        <UFormField
          label="Año"
          name="anio"
          help="Opcional. Si pones la fecha, el año sale de ella."
        >
          <UInput
            v-model="form.anio"
            inputmode="numeric"
            maxlength="4"
            class="w-full"
            placeholder="2026"
          />
        </UFormField>
        <UFormField
          label="Fecha"
          name="fecha"
          help="Opcional."
        >
          <UInput
            v-model="form.fecha"
            type="date"
            class="w-full"
          />
        </UFormField>
      </div>

      <UFormField
        label="Enlace de la presentación"
        name="enlace"
        help="Por ejemplo, de Slides.com. Debe empezar con https://"
      >
        <div class="flex gap-2">
          <UInput
            v-model="form.enlace"
            type="url"
            class="w-full"
            placeholder="https://slides.com/..."
            maxlength="500"
          />
          <UButton
            label="Traer datos"
            :icon="ICONOS.actualizar"
            color="neutral"
            variant="outline"
            class="shrink-0"
            :loading="trayendo"
            :disabled="!form.enlace.trim()"
            @click="traerDatos"
          />
        </div>
      </UFormField>

      <UFormField
        label="Archivo HTML"
        name="archivo"
        help="Opcional si ya pusiste el enlace. Con archivo, la presentación se abre dentro de tu sitio."
      >
        <PanelSubidaHtml
          v-model="archivo"
          :peso-actual="pesoActual"
        />
        <UCheckbox
          v-if="ponencia?.tieneHtml"
          v-model="form.quitarHtml"
          class="mt-3"
          label="Quitar el archivo HTML guardado"
          description="Necesitas dejar el enlace para que la ponencia siga funcionando."
        />
        <p
          v-if="errorOrigen"
          class="mt-2 text-small text-error"
          role="alert"
        >
          {{ errorOrigen }}
        </p>
      </UFormField>

      <UFormField
        label="Imagen de portada"
        name="portada"
        help="Para la miniatura cuando no hay archivo HTML. Se llena sola al guardar o al traer los datos del enlace."
      >
        <UInput
          v-model="form.portada"
          type="url"
          class="w-full"
          placeholder="https://..."
          maxlength="500"
        />
      </UFormField>

      <USwitch
        v-model="form.publicada"
        label="Publicada"
        description="Si está apagada, queda como borrador y no aparece en el sitio."
      />

      <div class="flex justify-end gap-3">
        <UButton
          label="Cancelar"
          color="neutral"
          variant="outline"
          to="/admin/ponencias"
        />
        <UButton
          type="submit"
          :label="ponencia ? 'Guardar cambios' : 'Crear ponencia'"
          :loading="enviando"
        />
      </div>
    </div>

    <div>
      <h2 class="mb-3 text-label text-ink">
        Vista previa
      </h2>
      <PanelVistaPrevia
        v-if="vistaPrevia"
        :html="vistaPrevia"
      />
      <span
        v-else
        class="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border border-hairline bg-surface-tint text-brand-text"
      >
        <img
          v-if="form.portada"
          :src="form.portada"
          alt="Portada de la ponencia"
          referrerpolicy="no-referrer"
          class="absolute inset-0 size-full object-cover"
        >
        <BaseIcono
          v-else
          nombre="ponencia"
          tamano="lg"
        />
      </span>
    </div>
  </UForm>
</template>
