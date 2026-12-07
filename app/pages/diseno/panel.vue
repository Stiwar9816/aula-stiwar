<script setup lang="ts">
if (!import.meta.dev) throw createError({ statusCode: 404, fatal: true })
definePageMeta({ layout: 'panel' })
useSeoMeta({ title: 'Guía de diseño: panel', robots: 'noindex' })
</script>

<template>
  <div class="space-y-8">
    <PanelEncabezadoPagina
      titulo="Subir presentación"
      descripcion="Elige la materia, escribe el título y sube el archivo HTML."
    >
      <UButton
        label="Cancelar"
        color="neutral"
        variant="outline"
      />
      <UButton
        label="Guardar"
        :leading-icon="ICONOS.confirmar"
      />
    </PanelEncabezadoPagina>

    <div class="grid gap-5 rounded-lg border border-hairline bg-surface-card p-6 shadow-card">
      <UFormField label="Materia">
        <USelect
          class="w-full"
          :items="MATERIAS_SEMILLA.map(m => ({ label: m.nombre, value: m.slug }))"
          model-value="algoritmos-ii"
        />
      </UFormField>
      <UFormField label="Título">
        <UInput
          class="w-full"
          placeholder="Recursión y pila de llamadas"
        />
      </UFormField>
      <UFormField
        label="Resumen"
        help="Una frase que diga de qué trata la clase."
      >
        <UTextarea
          class="w-full"
          :rows="3"
        />
      </UFormField>
    </div>
  </div>
</template>
