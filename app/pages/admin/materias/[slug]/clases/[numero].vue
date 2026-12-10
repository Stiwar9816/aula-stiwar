<script setup lang="ts">
definePageMeta({ layout: 'panel' })

const { slug, numero } = useRoute().params as { slug: string, numero: string }
const { avisar } = useAdminApi()
const { data: materias } = await useAdminFetch<Materia[]>('/api/admin/materias')
const materia = materias.value?.find(m => m.slug === slug)
const { data: clase } = await useAdminFetch<Presentacion & { html: string }>(`/api/admin/clases/${slug}/${numero}`)
if (!materia || !clase.value) throw createError({ statusCode: 404, statusMessage: 'Clase no encontrada', fatal: true })
const { data: clasesMateria } = await useAdminFetch<Presentacion[]>(`/api/admin/clases?materia=${slug}`)
const unidades = computed(() => [...new Set((clasesMateria.value ?? []).map(c => c.unidad).filter((u): u is string => !!u))])
useSeoMeta({ title: clase.value.titulo, robots: 'noindex' })

async function guardado() {
  avisar('Cambios guardados')
  await navigateTo(`/admin/materias/${slug}`)
}
</script>

<template>
  <div class="space-y-8">
    <PanelEncabezadoPagina
      :titulo="`Clase ${clase!.numero}`"
      :descripcion="materia!.nombre"
    />
    <PanelFormularioClase
      :materia="materia!"
      :unidades="unidades"
      :clase="clase!"
      @guardado="guardado"
    />
    <PanelAdjuntos
      :materia="slug"
      :numero="clase!.numero"
    />
  </div>
</template>
