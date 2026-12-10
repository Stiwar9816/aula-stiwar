<script setup lang="ts">
const props = defineProps<{
  presentacion: Presentacion
  color: ColorMateria
  /** Si se da, se muestra sobre el título (útil cuando la lista mezcla materias). */
  materiaNombre?: string
  /** Cuántos archivos (talleres, guías) tiene la clase. */
  adjuntos?: number
  /** Cuántos videos tiene la clase. */
  videos?: number
  /** Posición en la lista, para escalonar la entrada. */
  indice?: number
}>()

const reciente = computed(() => esReciente(props.presentacion.fecha))
const estilo = computed(() => CLASES_MATERIA[props.color])
const { guardar } = useUltimaClase()
// Las presentaciones son archivos estáticos: se abren con un enlace normal.
const enlace = computed(() => `/p/${props.presentacion.materia}/${props.presentacion.numero}/`)
</script>

<template>
  <a
    :href="enlace"
    :style="{ '--i': indice ?? 0 }"
    class="animar-entrada group flex flex-col gap-4 rounded-lg border border-hairline bg-surface-card p-4 shadow-card transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-focus sm:flex-row sm:items-center sm:gap-5 sm:p-5"
    @click="guardar({ materia: presentacion.materia, numero: presentacion.numero })"
  >
    <!-- En celular la miniatura va arriba; en pantallas anchas, junto al número. -->
    <PublicoMiniatura
      :src="enlace"
      :imagen="presentacion.tieneMiniatura ? `/m/${presentacion.materia}/${presentacion.numero}.jpg` : undefined"
      :fondo="estilo.fondo"
      class="order-first sm:order-2"
    />
    <div class="flex items-center gap-4 sm:contents">
      <span
        class="flex size-12 shrink-0 items-center justify-center rounded-full text-label sm:order-1"
        :class="[estilo.fondo, estilo.texto]"
      >
        {{ String(presentacion.numero).padStart(2, '0') }}
      </span>
      <span class="min-w-0 flex-1 sm:order-3">
        <span
          v-if="materiaNombre"
          class="block text-eyebrow uppercase"
          :class="estilo.texto"
        >{{ materiaNombre }}</span>
        <span class="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span class="text-subtitle text-ink">{{ presentacion.titulo }}</span>
          <ComunEtiquetaEstado
            v-if="reciente"
            estado="nueva"
          />
        </span>
        <span class="mt-1 block text-small text-ink-muted">{{ presentacion.resumen }}</span>
        <span
          v-if="adjuntos || videos"
          class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-brand-text"
        >
          <span
            v-if="adjuntos"
            class="inline-flex items-center gap-1.5"
          >
            <BaseIcono
              nombre="adjunto"
              tamano="sm"
            />
            {{ adjuntos === 1 ? '1 archivo' : `${adjuntos} archivos` }}
          </span>
          <span
            v-if="videos"
            class="inline-flex items-center gap-1.5"
          >
            <BaseIcono
              nombre="video"
              tamano="sm"
            />
            {{ videos === 1 ? '1 video' : `${videos} videos` }}
          </span>
        </span>
      </span>
      <span class="hidden items-center gap-2 text-small text-ink-subtle sm:order-4 sm:flex">
        <BaseIcono
          nombre="calendario"
          tamano="sm"
        />
        {{ fechaCorta(presentacion.fecha) }}
      </span>
      <BaseIcono
        nombre="flecha"
        class="shrink-0 text-ink transition group-hover:translate-x-1 sm:order-5"
      />
    </div>
  </a>
</template>
