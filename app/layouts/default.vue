<template>
  <div class="flex min-h-screen flex-col">
    <PublicoEncabezado />
    <main class="flex-1">
      <slot />
    </main>
    <PublicoPie />
  </div>
</template>
