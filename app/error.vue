<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const noExiste = computed(() => props.error.statusCode === 404)

useSeoMeta({ title: noExiste.value ? 'No encontrada' : 'Algo salió mal', robots: 'noindex' })
</script>

<template>
  <UApp>
    <NuxtLayout>
      <UContainer class="py-20">
        <ComunEstadoVacio
          :icono="noExiste ? 'buscar' : 'alerta'"
          :titulo="noExiste ? 'Esta página no existe' : 'Algo salió mal'"
          :descripcion="noExiste ? 'Puede que el enlace esté mal escrito o que la clase ya no esté publicada.' : 'Intenta de nuevo en un momento.'"
        >
          <UButton
            label="Volver al inicio"
            :leading-icon="ICONOS.volver"
            @click="clearError({ redirect: '/' })"
          />
        </ComunEstadoVacio>
      </UContainer>
    </NuxtLayout>
  </UApp>
</template>
