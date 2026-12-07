<script setup lang="ts">
const props = defineProps<{ ponencia: Ponencia, indice?: number }>()

const destino = computed(() => rutaPonencia(props.ponencia))
const detalle = computed(() => detallePonencia(props.ponencia))
const fallo = ref(false)
</script>

<template>
  <a
    v-if="destino"
    :href="destino.href"
    :target="destino.externa ? '_blank' : undefined"
    :rel="destino.externa ? 'noopener noreferrer' : undefined"
    class="animar-entrada group flex h-full flex-col overflow-hidden rounded-xl border border-hairline bg-surface-card shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-float focus-visible:outline-2 focus-visible:outline-focus"
    :style="{ '--i': indice ?? 0 }"
  >
    <!-- Con HTML propio, la miniatura es la presentación; si no, la portada del enlace; si no, un icono. -->
    <div class="p-3 pb-0">
      <PublicoMiniatura
        v-if="ponencia.tieneHtml"
        :src="destino.href"
        :imagen="ponencia.tieneMiniatura ? `/m/ponencias/${ponencia.slug}.jpg` : undefined"
        ancha
      />
      <span
        v-else
        class="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-md border border-hairline bg-surface-tint text-brand-text"
        aria-hidden="true"
      >
        <img
          v-if="ponencia.portada && !fallo"
          :src="ponencia.portada"
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          class="absolute inset-0 size-full object-cover"
          @error="fallo = true"
        >
        <BaseIcono
          v-else
          nombre="ponencia"
          tamano="lg"
        />
      </span>
    </div>

    <div class="flex flex-1 flex-col p-6 pt-5">
      <p
        v-if="detalle"
        class="text-eyebrow uppercase text-brand-text"
      >
        {{ detalle }}
      </p>
      <h3
        class="text-title-3 text-ink"
        :class="detalle ? 'mt-2' : ''"
      >
        {{ ponencia.titulo }}
      </h3>
      <p
        v-if="ponencia.resumen"
        class="mt-2 line-clamp-3 text-body text-ink-muted"
      >
        {{ ponencia.resumen }}
      </p>

      <p class="mt-auto flex items-center gap-3 pt-6 text-label uppercase text-brand-text">
        <span class="flex size-9 items-center justify-center rounded-full bg-surface-tint transition group-hover:translate-x-1">
          <BaseIcono
            :nombre="destino.externa ? 'externo' : 'flecha'"
            tamano="sm"
          />
        </span>
        Ver presentación
        <span
          v-if="destino.externa"
          class="sr-only"
        >(se abre en otra pestaña)</span>
      </p>
    </div>
  </a>
</template>
