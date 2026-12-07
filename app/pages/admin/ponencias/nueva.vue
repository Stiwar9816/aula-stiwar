<script setup lang="ts">
definePageMeta({ layout: 'panel' })
useSeoMeta({ title: 'Nueva ponencia', robots: 'noindex' })

const { avisar } = useAdminApi()

async function guardado() {
  avisar('Ponencia creada')
  await navigateTo('/admin/ponencias')
}
</script>

<template>
  <div class="space-y-8">
    <PanelEncabezadoPagina
      titulo="Nueva ponencia"
      descripcion="Queda como borrador hasta que la publiques."
    />
    <PanelFormularioPonencia @guardado="guardado" />
  </div>
</template>
