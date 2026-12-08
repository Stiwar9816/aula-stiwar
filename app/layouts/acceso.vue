<template>
  <main class="flex min-h-screen items-center justify-center p-3 sm:p-8">
    <div class="grid w-full max-w-5xl overflow-hidden rounded-xl border border-hairline bg-surface-card shadow-float gap-3 p-3 lg:grid-cols-2 lg:gap-4 lg:p-4">
      <!-- Panel de marca: arriba del formulario en celular, a la izquierda en pantallas anchas. -->
      <aside class="relative flex flex-col overflow-hidden rounded-lg bg-linear-to-br from-panel-ini to-panel-fin p-6 text-white sm:p-8 lg:min-h-[34rem] lg:p-10">
        <p class="text-eyebrow uppercase opacity-80">
          Panel de administración
        </p>
        <h2 class="mt-3 text-title-2 lg:mt-4 lg:text-title-1">
          Tus clases, en orden y a un clic de tus estudiantes.
        </h2>
        <p class="mt-3 max-w-xs text-body opacity-85 lg:mt-4">
          Crea las materias, sube cada presentación y decide cuándo publicarla.
        </p>

        <!-- Pila de diapositivas, solo decoración. -->
        <div
          class="relative mt-6 h-28 sm:h-36 lg:mt-auto lg:h-48"
          aria-hidden="true"
        >
          <div class="absolute bottom-0 left-8 aspect-video w-40 sm:w-52 lg:w-60 rotate-6 rounded-lg border border-white/25 bg-white/10" />
          <div class="absolute bottom-3 left-4 aspect-video w-40 sm:w-52 lg:w-60 -rotate-3 rounded-lg border border-white/25 bg-white/15" />
          <div class="absolute bottom-6 left-0 flex aspect-video w-40 sm:w-52 lg:w-60 flex-col gap-2 rounded-lg border border-white/30 bg-white/20 p-4 backdrop-blur-sm">
            <span class="h-3 w-1/2 rounded-full bg-white/70" />
            <span class="h-2 w-4/5 rounded-full bg-white/40" />
            <span class="h-2 w-3/5 rounded-full bg-white/40" />
            <span class="mt-auto h-6 w-1/4 rounded-md bg-white/30" />
          </div>
        </div>
      </aside>

      <div class="flex flex-col justify-center p-3 pt-6 sm:p-10 lg:p-10">
        <MarcaLogo
          variante="completo"
          tamano="lg"
          class="mb-8"
        />
        <slot />
        <NuxtLink
          to="/"
          class="mt-8 inline-flex w-fit items-center gap-2 text-small text-ink-muted transition hover:text-ink"
        >
          <BaseIcono
            nombre="volver"
            tamano="sm"
          />
          Volver al sitio
        </NuxtLink>
      </div>
    </div>
  </main>
</template>
