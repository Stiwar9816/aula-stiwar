<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const noExiste = computed(() => props.error.statusCode === 404)
const codigo = computed(() => String(props.error.statusCode || 500))
// En el 404, el cero se dibuja como una diapositiva.
const caracteres = computed(() => codigo.value.split(''))

const titulo = computed(() => noExiste.value ? 'Esta página no existe' : 'Algo salió mal')
const descripcion = computed(() => noExiste.value
  ? 'Puede que el enlace tenga un error o que la clase ya no esté publicada. Revisa la dirección o vuelve al inicio para buscarla por materia.'
  : 'No pudimos cargar esta página. Intenta de nuevo en un momento.')

useSeoMeta({ title: noExiste.value ? 'Página no encontrada' : 'Algo salió mal', robots: 'noindex' })

function inicio() {
  clearError({ redirect: '/' })
}

async function atras() {
  await clearError()
  if (window.history.length > 1) window.history.back()
  else await navigateTo('/')
}
</script>

<template>
  <UApp>
    <NuxtLayout>
      <section class="relative overflow-hidden py-14 sm:py-20">
        <!-- Mancha de fondo, como la del resto del sitio. -->
        <div
          class="absolute -top-24 -right-32 size-[34rem] rounded-full bg-surface-tint"
          aria-hidden="true"
        />

        <UContainer class="relative grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div class="max-w-md">
            <p class="text-eyebrow uppercase text-brand-text">
              Error {{ codigo }}
            </p>
            <h1 class="mt-4 text-title-1 text-ink sm:text-display">
              {{ titulo }}
            </h1>
            <p class="mt-5 text-lead text-ink-muted">
              {{ descripcion }}
            </p>
            <div class="mt-8 flex flex-wrap gap-3">
              <UButton
                label="Volver al inicio"
                :leading-icon="ICONOS.volver"
                size="xl"
                @click="inicio"
              />
              <UButton
                label="Página anterior"
                variant="outline"
                color="neutral"
                size="xl"
                @click="atras"
              />
            </div>
          </div>

          <div
            class="flex items-center justify-center gap-[0.04em] justify-self-center text-[clamp(6.5rem,24vw,14rem)] leading-none font-extrabold text-brand-text select-none lg:justify-self-end"
            role="img"
            :aria-label="`Error ${codigo}`"
          >
            <template
              v-for="(c, i) in caracteres"
              :key="i"
            >
              <span
                v-if="noExiste && c === '0'"
                class="flex h-[0.74em] w-[0.9em] items-center justify-center rounded-[0.1em] border-[0.05em] border-brand-text bg-surface-card shadow-float"
                aria-hidden="true"
              >
                <UIcon
                  :name="ICONOS.buscar"
                  class="size-[0.3em]"
                />
              </span>
              <span
                v-else
                aria-hidden="true"
              >{{ c }}</span>
            </template>
          </div>
        </UContainer>
      </section>
    </NuxtLayout>
  </UApp>
</template>
