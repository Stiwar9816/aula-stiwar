<script setup lang="ts">
const items: { etiqueta: string, to: string, icono: NombreIcono }[] = [
  { etiqueta: 'Resumen', to: '/admin', icono: 'panel' },
  { etiqueta: 'Materias', to: '/admin/materias', icono: 'materia' },
  { etiqueta: 'Ponencias', to: '/admin/ponencias', icono: 'ponencia' },
  { etiqueta: 'Mantenimiento', to: '/admin/mantenimiento', icono: 'herramienta' }
]
</script>

<template>
  <aside class="flex w-64 shrink-0 flex-col bg-surface-inverse p-5 text-on-inverse">
    <NuxtLink
      to="/admin"
      class="rounded-lg focus-visible:outline-2 focus-visible:outline-focus"
      :aria-label="`${SITIO.nombre}, resumen del panel`"
    >
      <MarcaLogo
        sobre-oscuro
        alt=""
      />
    </NuxtLink>

    <nav
      class="mt-10 flex flex-col gap-1"
      aria-label="Panel"
    >
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="flex items-center gap-3 rounded-md px-3 py-2.5 text-label text-on-inverse-muted transition hover:bg-white/10 hover:text-on-inverse focus-visible:outline-2 focus-visible:outline-focus"
        active-class="bg-white/10 !text-on-inverse"
        exact-active-class="bg-white/10 !text-on-inverse"
      >
        <BaseIcono :nombre="item.icono" />
        {{ item.etiqueta }}
      </NuxtLink>
    </nav>

    <div class="mt-auto flex flex-col gap-1">
      <NuxtLink
        to="/"
        class="flex items-center gap-3 rounded-md px-3 py-2.5 text-label text-on-inverse-muted transition hover:bg-white/10 hover:text-on-inverse focus-visible:outline-2 focus-visible:outline-focus"
      >
        <BaseIcono nombre="externo" />
        Ver el sitio
      </NuxtLink>
      <slot name="pie" />
    </div>
  </aside>
</template>
