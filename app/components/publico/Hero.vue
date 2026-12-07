<script setup lang="ts">
defineProps<{
  eyebrow: string
  titulo: string
  descripcion: string
  accion: { label: string, to: string }
  imagen?: string
  textoImagen: string
}>()
</script>

<template>
  <section class="py-14 sm:py-20">
    <UContainer class="grid items-center gap-12 lg:grid-cols-[1fr_auto]">
      <div class="max-w-xl">
        <p class="text-eyebrow uppercase text-brand-text">
          {{ eyebrow }}
        </p>
        <h1 class="mt-4 text-title-1 text-ink sm:text-display">
          {{ titulo }}
        </h1>
        <p class="mt-5 text-lead text-ink-muted">
          {{ descripcion }}
        </p>
        <div class="mt-8">
          <UButton
            :to="accion.to"
            :label="accion.label"
            :trailing-icon="ICONOS.flecha"
            size="xl"
          />
        </div>
        <div class="mt-6 empty:hidden">
          <slot name="extra" />
        </div>
      </div>

      <div class="justify-self-center lg:justify-self-end">
        <MarcaArco
          :src="imagen"
          :alt="textoImagen"
          :radio="160"
        />
      </div>
    </UContainer>
  </section>
</template>
