<script setup lang="ts">
definePageMeta({ layout: 'panel' })

const slug = String(useRoute().params.slug)
const { avisar } = useAdminApi()
const { data: ponencia } = await useAdminFetch<Ponencia & { html?: string }>(`/api/admin/ponencias/${slug}`)
if (!ponencia.value) throw createError({ statusCode: 404, statusMessage: 'Ponencia no encontrada', fatal: true })
useSeoMeta({ title: ponencia.value.titulo, robots: 'noindex' })

async function guardado() {
  avisar('Cambios guardados')
  await navigateTo('/admin/ponencias')
}
</script>

<template>
  <div class="space-y-8">
    <PanelEncabezadoPagina
      titulo="Editar ponencia"
      :descripcion="ponencia!.titulo"
    />
    <PanelFormularioPonencia
      :ponencia="ponencia!"
      @guardado="guardado"
    />
  </div>
</template>
