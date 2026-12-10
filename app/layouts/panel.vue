<script setup lang="ts">
const { cerrarSesion } = useAdminApi()
</script>

<template>
  <div class="flex min-h-screen">
    <PanelBarraLateral class="hidden lg:flex">
      <template #pie>
        <button
          type="button"
          class="flex items-center gap-3 rounded-md px-3 py-2.5 text-label text-on-inverse-muted transition hover:bg-white/10 hover:text-on-inverse focus-visible:outline-2 focus-visible:outline-focus"
          @click="cerrarSesion"
        >
          <BaseIcono nombre="salir" />
          Salir
        </button>
      </template>
    </PanelBarraLateral>
    <div class="min-w-0 flex-1">
      <div class="flex items-center justify-between border-b border-hairline bg-surface-card px-6 py-3 lg:justify-end">
        <nav
          class="flex items-center gap-1 lg:hidden"
          aria-label="Panel"
        >
          <UButton
            label="Resumen"
            to="/admin"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UButton
            label="Materias"
            to="/admin/materias"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UButton
            label="Ponencias"
            to="/admin/ponencias"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UButton
            label="Mantenimiento"
            to="/admin/mantenimiento"
            color="neutral"
            variant="ghost"
            size="sm"
          />
          <UButton
            label="Salir"
            :icon="ICONOS.salir"
            color="neutral"
            variant="ghost"
            size="sm"
            @click="cerrarSesion"
          />
        </nav>
        <UColorModeButton />
      </div>
      <main
        class="mx-auto p-6 sm:p-10"
        :class="$route.meta.ancho === 'amplio' ? 'max-w-7xl' : 'max-w-5xl'"
      >
        <slot />
      </main>
    </div>
  </div>
</template>
