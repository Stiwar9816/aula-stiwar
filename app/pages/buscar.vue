<script setup lang="ts">
const ruta = useRoute()
const inicial = typeof ruta.query.q === 'string' ? ruta.query.q : ''

useSeoMeta({ title: 'Buscar', robots: 'noindex, follow' })

// La consulta queda en la dirección: se puede compartir o volver con «atrás».
function alConsultar(q: string) {
  void navigateTo({ path: '/buscar', query: q ? { q } : {} }, { replace: true })
}
</script>

<template>
  <UContainer class="max-w-3xl py-14">
    <ComunTituloSeccion
      eyebrow="Buscar"
      titulo="¿Qué estás buscando?"
      descripcion="Busca entre clases, materias, ponencias y materiales de apoyo."
    />
    <div class="mt-8">
      <PublicoPanelBusqueda
        :inicial="inicial"
        @consulta="alConsultar"
      />
    </div>
  </UContainer>
</template>
