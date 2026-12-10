<script setup lang="ts">
const props = defineProps<{ video: Video }>()

const analisis = computed(() => analizarVideo(props.video.url))
const titulo = computed(() => props.video.titulo || 'Video de la clase')
const reproduciendo = ref(false)
const portada = computed(() => analisis.value?.miniatura)
// Solo YouTube acepta pedir que arranque solo; con los demás basta el clic que ya dio la persona.
const origen = computed(() => {
  const embed = analisis.value?.embed
  if (!embed) return undefined
  return analisis.value?.proveedor === 'youtube' ? `${embed}?autoplay=1&rel=0` : embed
})
</script>

<template>
  <div v-if="analisis">
    <!-- El reproductor no se carga hasta que se pide: la página pesa lo mismo con o sin videos. -->
    <div
      v-if="origen"
      class="relative aspect-video overflow-hidden rounded-lg border border-hairline bg-surface-tint"
    >
      <iframe
        v-if="reproduciendo"
        :src="origen"
        :title="titulo"
        class="absolute inset-0 size-full"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
      />
      <button
        v-else
        type="button"
        class="group/v absolute inset-0 flex size-full items-center justify-center focus-visible:outline-2 focus-visible:outline-focus"
        :aria-label="`Reproducir: ${titulo}`"
        @click="reproduciendo = true"
      >
        <img
          v-if="portada"
          :src="portada"
          referrerpolicy="no-referrer"
          alt=""
          loading="lazy"
          class="absolute inset-0 size-full object-cover"
        >
        <span class="relative flex size-14 items-center justify-center rounded-full bg-surface-inverse/85 text-on-inverse shadow-card transition group-hover/v:scale-105">
          <BaseIcono
            nombre="reproducir"
            tamano="lg"
          />
        </span>
      </button>
    </div>

    <a
      v-else
      :href="video.url"
      target="_blank"
      rel="noopener noreferrer"
      class="group/v relative flex aspect-video flex-col items-center justify-center gap-3 overflow-hidden rounded-lg border border-hairline bg-surface-tint p-4 text-center transition hover:bg-surface-card focus-visible:outline-2 focus-visible:outline-focus"
    >
      <img
        v-if="portada"
        :src="portada"
        referrerpolicy="no-referrer"
        alt=""
        loading="lazy"
        class="absolute inset-0 size-full object-cover"
      >
      <span
        class="relative flex flex-col items-center gap-2"
        :class="portada ? 'rounded-lg bg-surface-inverse/85 px-4 py-3 text-on-inverse' : 'text-ink'"
      >
        <BaseIcono
          nombre="externo"
          tamano="lg"
          :class="portada ? '' : 'text-brand-text'"
        />
        <span class="text-label">Abrir el video en otra pestaña</span>
      </span>
    </a>

    <p class="mt-2 text-small text-ink-muted">
      {{ titulo }}
    </p>
  </div>
</template>
