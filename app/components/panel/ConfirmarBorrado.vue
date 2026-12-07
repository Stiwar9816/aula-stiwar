<script setup lang="ts">
defineProps<{
  titulo: string
  detalle: string
  cargando?: boolean
}>()
const abierto = defineModel<boolean>('open', { default: false })
defineEmits<{ confirmar: [] }>()
</script>

<template>
  <UModal
    v-model:open="abierto"
    :title="titulo"
    :description="detalle"
  >
    <template #footer>
      <div class="flex w-full justify-end gap-3">
        <UButton
          label="Cancelar"
          color="neutral"
          variant="outline"
          @click="abierto = false"
        />
        <UButton
          label="Borrar"
          color="error"
          :icon="ICONOS.borrar"
          :loading="cargando"
          @click="$emit('confirmar')"
        />
      </div>
    </template>
  </UModal>
</template>
