<script setup lang="ts">
const props = defineProps<{
  materia: Materia
  /** La clase que se edita, con su HTML guardado. Sin ella, es una clase nueva. */
  clase?: Presentacion & { html: string }
}>()
const emit = defineEmits<{ guardado: [] }>()

const { manejarError, avisar } = useAdminApi()
const miniaturas = useMiniaturas()

const hoy = () => new Date().toLocaleDateString('en-CA')
const estado = reactive({
  titulo: props.clase?.titulo ?? '',
  resumen: props.clase?.resumen ?? '',
  fecha: props.clase?.fecha ?? hoy(),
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
