<script setup lang="ts">
const props = withDefaults(defineProps<{
  nombre: NombreIcono
  tamano?: 'sm' | 'md' | 'lg'
}>(), { tamano: 'md' })

const tamanos = { sm: 'size-4', md: 'size-5', lg: 'size-7' } as const
</script>

<template>
  <UIcon
    :name="ICONOS[props.nombre]"
    :class="tamanos[props.tamano]"
    aria-hidden="true"
  />
</template>
