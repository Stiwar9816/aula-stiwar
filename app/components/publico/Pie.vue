<script setup lang="ts">
const { redes } = useRuntimeConfig().public

// Las redes sin enlace no se muestran. Los iconos van escritos completos para que el empaquetador los incluya.
const enlaces = computed(() => [
  { nombre: 'LinkedIn', href: redes.linkedin, icono: 'i-simple-icons-linkedin' },
  { nombre: 'GitHub', href: redes.github, icono: 'i-simple-icons-github' }
].filter(e => e.href))

const explorar = [
  { label: 'Materias', to: '/#materias' },
  { label: 'Ponencias', to: '/ponencias' },
  { label: 'Buscar', to: '/buscar' }
]
const anio = new Date().getFullYear()
</script>

<template>
  <footer class="mt-20 bg-surface-inverse text-on-inverse">
    <UContainer class="grid gap-10 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        <p class="text-title-3">
          {{ SITIO.nombre }}
        </p>
        <p class="mt-2 max-w-xs text-body text-on-inverse-muted">
          {{ SITIO.rol }}
        </p>
        <p class="mt-1 text-small text-on-inverse-muted">
          {{ SITIO.programa }}
        </p>
      </div>

      <nav aria-label="Explorar">
        <p class="text-eyebrow uppercase text-on-inverse-muted">
          Explorar
        </p>
        <ul class="mt-3 flex flex-col gap-2">
          <li
            v-for="e in explorar"
            :key="e.to"
          >
            <NuxtLink
              :to="e.to"
              class="text-body text-on-inverse transition hover:underline focus-visible:outline-2 focus-visible:outline-focus"
            >
              {{ e.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div v-if="enlaces.length">
        <p class="text-eyebrow uppercase text-on-inverse-muted">
          Encuéntrame en
        </p>
        <ul class="mt-3 flex flex-col gap-2">
          <li
            v-for="e in enlaces"
            :key="e.nombre"
          >
            <a
              :href="e.href"
              :target="e.href.startsWith('mailto:') ? undefined : '_blank'"
              rel="noopener noreferrer"
              class="group inline-flex items-center gap-3 text-body text-on-inverse focus-visible:outline-2 focus-visible:outline-focus"
            >
              <span class="flex size-9 items-center justify-center rounded-full bg-on-inverse/10 transition group-hover:bg-on-inverse/20">
                <UIcon
                  :name="e.icono"
                  class="size-4.5"
                />
              </span>
              <span class="group-hover:underline">{{ e.nombre }}</span>
            </a>
          </li>
        </ul>
      </div>
    </UContainer>

    <div class="border-t border-on-inverse/15">
      <UContainer class="flex flex-col gap-2 py-5 text-small text-on-inverse-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {{ anio }} {{ SITIO.autor }}</p>
        <p>Hecho para que la clase no se pierda entre correos y carpetas.</p>
      </UContainer>
    </div>
  </footer>
</template>
