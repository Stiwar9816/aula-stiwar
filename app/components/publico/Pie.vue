<template>
  <footer class="mt-20 bg-surface-inverse text-on-inverse">
    <UContainer class="flex flex-col gap-6 py-10 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-title-3">
          {{ SITIO.nombre }}
        </p>
        <p class="mt-1 text-body text-on-inverse-muted">
          {{ SITIO.autor }} · {{ SITIO.rol }}
        </p>
      </div>
      <p class="text-small text-on-inverse-muted">
        © {{ new Date().getFullYear() }} {{ SITIO.autor }}
      </p>
    </UContainer>
  </footer>
</template>
