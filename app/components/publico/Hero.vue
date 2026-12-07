<script setup lang="ts">
defineProps<{
  eyebrow: string
  titulo: string
  /** Segunda línea del título, resaltada con color y subrayado. */
  destacado?: string
  descripcion: string
  accion: { label: string, to: string }
  accionSecundaria?: { label: string, to: string }
  imagen?: string
  textoImagen: string
  /** Números reales del sitio (materias, clases, ponencias). Los que valen cero no se muestran. */
  cifras?: Array<{ valor: number, etiqueta: string }>
  /** Clase más reciente, para la tarjeta que flota sobre la foto. */
  ultima?: { materia: string, titulo: string, fecha: string, enlace: string }
}>()
</script>

<template>
  <section class="relative overflow-hidden py-14 sm:py-20">
    <!-- Fondo: un círculo suave y una malla de puntos. Son decoración, no llevan texto. -->
    <div
      class="pointer-events-none absolute -top-32 -right-32 size-[34rem] rounded-full bg-linear-to-br from-surface-tint to-transparent opacity-80"
      aria-hidden="true"
    />
    <div
      class="pointer-events-none absolute -bottom-6 left-4 hidden size-32 opacity-30 sm:block"
      style="background-image: radial-gradient(var(--cl-brand) 1.5px, transparent 1.5px); background-size: 14px 14px;"
      aria-hidden="true"
    />

    <UContainer class="relative grid items-center gap-14 lg:grid-cols-[1fr_auto]">
      <div class="max-w-xl">
        <p class="animar-entrada inline-flex items-center gap-2 rounded-full bg-surface-card py-1.5 pr-4 pl-3 text-eyebrow uppercase text-brand-text shadow-card ring-1 ring-hairline">
          <BaseIcono
            nombre="nueva"
            tamano="sm"
          />
          {{ eyebrow }}
        </p>

        <h1
          :style="{ '--i': 1 }"
          class="animar-entrada mt-5 text-title-1 text-ink sm:text-display"
        >
          {{ titulo }}
          <span
            v-if="destacado"
            class="relative block w-fit text-brand-text"
          >
            {{ destacado }}
            <svg
              class="absolute -bottom-2 left-0 h-3 w-full text-brand opacity-40"
              viewBox="0 0 200 12"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M2 8 C 50 2, 110 2, 198 7"
                fill="none"
                stroke="currentColor"
                stroke-width="4"
                stroke-linecap="round"
              />
            </svg>
          </span>
        </h1>

        <p
          :style="{ '--i': 2 }"
          class="animar-entrada mt-6 text-lead text-ink-muted"
        >
          {{ descripcion }}
        </p>

        <div
          :style="{ '--i': 3 }"
          class="animar-entrada mt-8 flex flex-wrap gap-3"
        >
          <UButton
            :to="accion.to"
            :label="accion.label"
            :trailing-icon="ICONOS.flecha"
            size="xl"
          />
          <UButton
            v-if="accionSecundaria"
            :to="accionSecundaria.to"
            :label="accionSecundaria.label"
            color="neutral"
            variant="outline"
            size="xl"
          />
        </div>

        <dl
          v-if="cifras?.some(c => c.valor > 0)"
          :style="{ '--i': 4 }"
          class="animar-entrada mt-8 flex w-fit flex-wrap gap-x-8 gap-y-3 rounded-lg border border-hairline bg-surface-card px-6 py-4 shadow-card"
        >
          <template
            v-for="c in cifras.filter(c => c.valor > 0)"
            :key="c.etiqueta"
          >
            <div>
              <dd class="text-title-3 text-brand-text">
                {{ c.valor }}
              </dd>
              <dt class="text-small text-ink-muted">
                {{ c.etiqueta }}
              </dt>
            </div>
          </template>
        </dl>

        <div class="mt-6 empty:hidden">
          <slot name="extra" />
        </div>
      </div>

      <div
        :style="{ '--i': 2 }"
        class="animar-entrada relative justify-self-center lg:justify-self-end"
      >
        <MarcaArco
          :src="imagen"
          :alt="textoImagen"
          :radio="160"
        />

        <a
          v-if="ultima"
          :href="ultima.enlace"
          class="group absolute -bottom-2 left-0 flex w-64 max-w-[85%] flex-col gap-1 rounded-lg border border-hairline bg-surface-card p-4 shadow-float transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-focus sm:-left-12"
        >
          <span class="text-eyebrow uppercase text-brand-text">Última clase publicada</span>
          <span class="line-clamp-2 text-subtitle text-ink">{{ ultima.titulo }}</span>
          <span class="flex items-end justify-between gap-2 text-small text-ink-muted">
            <span class="min-w-0">
              <span class="block truncate">{{ ultima.materia }}</span>
              <span class="block">{{ fechaCorta(ultima.fecha) }}</span>
            </span>
            <BaseIcono
              nombre="flecha"
              tamano="sm"
              class="shrink-0 text-brand-text transition group-hover:translate-x-0.5"
            />
          </span>
        </a>
      </div>
    </UContainer>
  </section>
</template>
