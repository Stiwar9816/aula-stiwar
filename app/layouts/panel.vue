<template>
  <div class="flex min-h-screen">
    <PanelBarraLateral class="hidden lg:flex" />
    <div class="min-w-0 flex-1">
      <div class="flex items-center justify-between border-b border-hairline bg-surface-card px-6 py-3 lg:justify-end">
        <MarcaLogo
          compacto
          class="lg:hidden"
        />
        <UColorModeButton />
      </div>
      <main class="mx-auto max-w-5xl p-6 sm:p-10">
        <slot />
      </main>
    </div>
  </div>
</template>
