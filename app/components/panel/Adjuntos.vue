<script setup lang="ts">
const props = defineProps<{ materia: string, numero: number }>()

const { manejarError, avisar } = useAdminApi()
const { data: lista, refresh } = await useAdminFetch<Adjunto[]>(`/api/admin/clases/${props.materia}/${props.numero}/adjuntos`)

const entrada = ref<HTMLInputElement>()
const arrastrando = ref(false)
const subiendo = ref<string[]>([])
const errores = ref<string[]>([])
const borrando = ref<Adjunto>()
const confirmando = ref(false)

const iconoDe = (nombre: string): string => /\.(png|jpe?g|gif|webp|svg)$/i.test(nombre) ? ICONOS.imagen : ICONOS.archivo

async function subir(archivos: File[]) {
  errores.value = []
  for (const f of archivos) {
    // Se revisa antes de enviar para dar el motivo al instante; el servidor repite la revisión.
    const r = validarAdjunto(limpiarNombreArchivo(f.name), f.size)
    if (!r.ok) {
      errores.value.push(r.motivo)
      continue
    }
    subiendo.value.push(f.name)
    try {
      const cuerpo = new FormData()
      cuerpo.append('archivo', f)
      await $fetch(`/api/admin/clases/${props.materia}/${props.numero}/adjuntos`, { method: 'POST', body: cuerpo })
    } catch (e) {
      const x = e as { statusCode?: number, data?: { message?: string } }
      if (x.statusCode === 401) return manejarError(e)
      errores.value.push(x.data?.message ?? `No se pudo subir «${f.name}».`)
    } finally {
      subiendo.value = subiendo.value.filter(n => n !== f.name)
    }
  }
  await refresh()
  if (!errores.value.length) avisar(archivos.length > 1 ? 'Archivos adjuntados' : 'Archivo adjuntado')
}

async function alElegir(e: Event) {
  const campo = e.target as HTMLInputElement
  await subir([...(campo.files ?? [])])
  campo.value = ''
}
async function alSoltar(e: DragEvent) {
  arrastrando.value = false
  await subir([...(e.dataTransfer?.files ?? [])])
}

async function borrar() {
  if (!borrando.value) return
  confirmando.value = true
  try {
    await $fetch(`/api/admin/adjuntos/${borrando.value.id}`, { method: 'DELETE' })
    borrando.value = undefined
    await refresh()
    avisar('Archivo borrado')
  } catch (e) {
    await manejarError(e)
  } finally {
    confirmando.value = false
  }
}
</script>

<template>
  <section aria-labelledby="titulo-adjuntos">
    <h2
      id="titulo-adjuntos"
      class="text-title-3 text-ink"
    >
      Archivos de la clase
    </h2>
    <p class="mt-1 text-body text-ink-muted">
      Talleres, guías de comandos, plantillas. Los estudiantes los ven en «Materiales» de la materia mientras la clase esté publicada. Hasta {{ formatoPeso(LIMITE_ADJUNTO_BYTES) }} cada uno.
    </p>

    <div
      class="mt-4 flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-6 text-center transition"
      :class="arrastrando ? 'border-brand bg-surface-tint' : 'border-border-control bg-surface-page'"
      @dragover.prevent="arrastrando = true"
      @dragleave="arrastrando = false"
      @drop.prevent="alSoltar"
    >
      <p class="text-body text-ink-muted">
        Arrastra aquí los archivos o
      </p>
      <UButton
        label="Elegir archivos"
        :leading-icon="ICONOS.subir"
        color="neutral"
        variant="outline"
        :loading="subiendo.length > 0"
        @click="entrada?.click()"
      />
      <input
        ref="entrada"
        type="file"
        multiple
        class="sr-only"
        tabindex="-1"
        aria-label="Archivos para adjuntar a la clase"
        @change="alElegir"
      >
    </div>

    <ul
      v-if="errores.length"
      class="mt-3 space-y-1"
      role="alert"
    >
      <li
        v-for="e in errores"
        :key="e"
        class="text-small text-error"
      >
        {{ e }}
      </li>
    </ul>

    <ul
      v-if="lista?.length"
      class="mt-4 flex flex-col gap-2"
    >
      <li
        v-for="a in lista"
        :key="a.id"
        class="flex items-center gap-3 rounded-lg border border-hairline bg-surface-card px-4 py-3 shadow-card"
      >
        <UIcon
          :name="iconoDe(a.nombre)"
          class="size-5 shrink-0 text-brand-text"
        />
        <span class="min-w-0 flex-1">
          <span class="block truncate text-label text-ink">{{ a.nombre }}</span>
          <span class="block text-small text-ink-muted">{{ formatoPeso(a.tamano) }}</span>
        </span>
        <UButton
          :to="`/api/admin/adjuntos/${a.id}`"
          external
          target="_blank"
          :icon="ICONOS.descargar"
          color="neutral"
          variant="ghost"
          :aria-label="`Abrir ${a.nombre}`"
        />
        <UButton
          :icon="ICONOS.borrar"
          color="error"
          variant="ghost"
          :aria-label="`Borrar ${a.nombre}`"
          @click="borrando = a"
        />
      </li>
    </ul>
    <p
      v-else
      class="mt-4 text-small text-ink-muted"
    >
      Todavía no hay archivos en esta clase.
    </p>

    <PanelConfirmarBorrado
      :open="Boolean(borrando)"
      :titulo="`¿Borrar «${borrando?.nombre}»?`"
      detalle="Los estudiantes dejarán de verlo y no se puede recuperar."
      :cargando="confirmando"
      @update:open="v => { if (!v) borrando = undefined }"
      @confirmar="borrar"
    />
  </section>
</template>
