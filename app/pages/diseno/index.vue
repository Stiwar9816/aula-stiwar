<script setup lang="ts">
// Guía viva del diseño. Solo existe en desarrollo.
if (!import.meta.dev) throw createError({ statusCode: 404, fatal: true })
useSeoMeta({ title: 'Guía de diseño', robots: 'noindex' })

const colores = [
  ['surface-page', 'bg-surface-page'], ['surface-card', 'bg-surface-card'], ['surface-tint', 'bg-surface-tint'],
  ['surface-inverse', 'bg-surface-inverse'], ['brand', 'bg-brand'], ['brand-text', 'bg-brand-text'],
  ['accent', 'bg-accent'], ['ink', 'bg-ink'], ['ink-muted', 'bg-ink-muted'], ['ink-subtle', 'bg-ink-subtle'],
  ['border-control', 'bg-border-control'], ['hairline', 'bg-hairline'],
  ['subject-1', 'bg-subject-1'], ['subject-2', 'bg-subject-2'], ['subject-3', 'bg-subject-3'],
  ['subject-4', 'bg-subject-4'], ['subject-5', 'bg-subject-5'],
  ['success-tint', 'bg-success-tint'], ['warning-tint', 'bg-warning-tint']
]
const textos = [
  ['display', 'text-display'], ['title-1', 'text-title-1'], ['title-2', 'text-title-2'], ['title-3', 'text-title-3'],
  ['subtitle', 'text-subtitle'], ['lead', 'text-lead'], ['body', 'text-body'], ['body-strong', 'text-body-strong'],
  ['small', 'text-small'], ['label', 'text-label'], ['eyebrow', 'text-eyebrow uppercase'], ['badge', 'text-badge']
]
const iconos = Object.keys(ICONOS) as NombreIcono[]
const clase: Presentacion = { materia: 'algoritmos-ii', numero: 3, titulo: 'Recursión y pila de llamadas', resumen: 'Cómo se ejecuta una función que se llama a sí misma.', fecha: '2026-03-14', estado: 'publicada' }
</script>

<template>
  <UContainer class="space-y-14 py-12">
    <ComunTituloSeccion
      eyebrow="Guía de diseño"
      titulo="Tokens, componentes e iconos"
      descripcion="Todo sale de tokens.css. Alterna el tema con el botón de arriba."
    />

    <section>
      <h2 class="text-title-3 text-ink">
        Color
      </h2>
      <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        <div
          v-for="[nombre, cls] in colores"
          :key="nombre"
        >
          <div
            class="h-14 rounded-md border border-hairline"
            :class="cls"
          />
          <p class="mt-1 text-small text-ink-muted">
            {{ nombre }}
          </p>
        </div>
      </div>
    </section>

    <section>
      <h2 class="text-title-3 text-ink">
        Tipografía
      </h2>
      <div class="mt-4 space-y-3">
        <p
          v-for="[nombre, cls] in textos"
          :key="nombre"
          class="text-ink"
          :class="cls"
        >
          {{ nombre }} · Tu clase, en el navegador.
        </p>
      </div>
    </section>

    <section>
      <h2 class="text-title-3 text-ink">
        Botones, etiquetas y campos
      </h2>
      <div class="mt-4 flex flex-wrap items-center gap-3">
        <UButton label="Primario" />
        <UButton
          label="Neutro"
          color="neutral"
          variant="outline"
        />
        <UButton
          label="Subir"
          :leading-icon="ICONOS.subir"
        />
        <UButton
          label="Borrar"
          color="error"
          variant="soft"
          :leading-icon="ICONOS.borrar"
        />
        <ComunEtiquetaEstado estado="publicada" />
        <ComunEtiquetaEstado estado="borrador" />
        <ComunEtiquetaEstado estado="nueva" />
      </div>
      <div class="mt-4 grid max-w-xl gap-4">
        <UFormField
          label="Título de la clase"
          help="El borde del campo cumple contraste 3:1."
        >
          <UInput
            class="w-full"
            placeholder="Recursión y pila de llamadas"
          />
        </UFormField>
      </div>
    </section>

    <section>
      <h2 class="text-title-3 text-ink">
        Piezas
      </h2>
      <div class="mt-4 grid gap-5 lg:grid-cols-2">
        <PublicoTarjetaMateria
          :materia="MATERIAS_SEMILLA[3]!"
          :clases="4"
        />
        <PublicoFilaClase
          :presentacion="clase"
          :color="1"
        />
      </div>
      <div class="mt-5">
        <ComunEstadoVacio
          icono="presentacion"
          titulo="Todavía no hay clases publicadas"
          descripcion="Las presentaciones aparecerán aquí a medida que se den las clases."
        />
      </div>
    </section>

    <section>
      <h2 class="text-title-3 text-ink">
        Portada
      </h2>
      <PublicoBeneficios />
      <PublicoRecientes
        :clases="PRESENTACIONES_MUESTRA"
        :materias="MATERIAS_SEMILLA"
      />
      <div class="mt-4">
        <PublicoContinuar
          :clases="PRESENTACIONES_MUESTRA"
          :materias="MATERIAS_SEMILLA"
        />
      </div>
    </section>

    <section>
      <h2 class="text-title-3 text-ink">
        Iconos ({{ iconos.length }})
      </h2>
      <div class="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8">
        <div
          v-for="n in iconos"
          :key="n"
          class="flex flex-col items-center gap-2 rounded-md border border-hairline bg-surface-card p-3 text-ink"
        >
          <BaseIcono
            :nombre="n"
            tamano="lg"
          />
          <span class="text-small text-ink-subtle">{{ n }}</span>
        </div>
      </div>
    </section>
  </UContainer>
</template>
