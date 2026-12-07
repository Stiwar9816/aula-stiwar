<script setup lang="ts">
const beneficios: { icono: NombreIcono, titulo: string, texto: string }[] = [
  { icono: 'reloj', titulo: 'A cualquier hora', texto: 'Abre la clase cuando la necesites, antes de un examen o después de faltar.' },
  { icono: 'abierto', titulo: 'Sin cuenta ni contraseña', texto: 'Entras y la abres.' },
  { icono: 'celular', titulo: 'En el celular o en el computador', texto: 'Se adapta a la pantalla que tengas a mano.' },
  { icono: 'actualizar', titulo: 'Siempre la versión vigente', texto: 'Si corrijo una clase, todos ven la corrección.' }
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
