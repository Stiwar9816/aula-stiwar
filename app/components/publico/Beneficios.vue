<script setup lang="ts">
const beneficios: { icono: NombreIcono, titulo: string, texto: string }[] = [
  { icono: 'reloj', titulo: 'Disponible cuando lo necesites', texto: 'Repasa antes de un parcial o ponte al día si faltaste a clase.' },
  { icono: 'abierto', titulo: 'Sin cuenta ni contraseña', texto: 'Abres la presentación desde el enlace, sin registrarte.' },
  { icono: 'celular', titulo: 'Celular o computador', texto: 'Cada presentación se adapta al tamaño de tu pantalla.' },
  { icono: 'actualizar', titulo: 'Siempre actualizado', texto: 'Si corrijo o amplío una clase, todos ven la versión nueva.' }
]
</script>

<template>
  <section
    class="py-10"
    aria-label="Por qué usar Aula Stiwar"
  >
    <UContainer>
      <ul class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <li
          v-for="beneficio in beneficios"
          :key="beneficio.titulo"
          class="flex flex-col gap-3"
        >
          <span class="flex size-12 items-center justify-center rounded-full bg-surface-tint text-brand-text">
            <BaseIcono
              :nombre="beneficio.icono"
              tamano="lg"
            />
          </span>
          <h3 class="text-subtitle text-ink">
            {{ beneficio.titulo }}
          </h3>
          <p class="text-small text-ink-muted">
            {{ beneficio.texto }}
          </p>
        </li>
      </ul>
    </UContainer>
  </section>
</template>
