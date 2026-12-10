<script setup lang="ts">
definePageMeta({ layout: 'panel' })

const slug = String(useRoute().params.slug)
const { avisar } = useAdminApi()
const { data: materias } = await useAdminFetch<Materia[]>('/api/admin/materias')
const materia = materias.value?.find(m => m.slug === slug)
if (!materia) throw createError({ statusCode: 404, statusMessage: 'Materia no encontrada', fatal: true })
const { data: clasesMateria } = await useAdminFetch<Presentacion[]>(`/api/admin/clases?materia=${slug}`)
const unidades = computed(() => [...new Set((clasesMateria.value ?? []).map(c => c.unidad).filter((u): u is string => !!u))])
useSeoMeta({ title: 'Nueva clase', robots: 'noindex' })

async function guardado() {
  avisar('Clase creada')
  await navigateTo(`/admin/materias/${slug}`)
}
</script>

<template>
  <div class="space-y-8">
    <PanelEncabezadoPagina
      titulo="Nueva clase"
      :descripcion="`Para ${materia!.nombre}. Queda como borrador hasta que la publiques. Los archivos adjuntos se agregan al editarla.`"
    />
    <PanelFormularioClase
      :materia="materia!"
      :unidades="unidades"
      @guardado="guardado"
    />
  </div>
</template>
