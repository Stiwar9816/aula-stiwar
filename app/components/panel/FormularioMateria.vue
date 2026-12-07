<script setup lang="ts">
const props = defineProps<{ materia?: Materia }>()
const emit = defineEmits<{ guardado: [] }>()

const { manejarError } = useAdminApi()

const iconos: { label: string, value: ClaveIconoMateria }[] = [
  { label: 'Código', value: 'codigo' },
  { label: 'Estructuras (árbol)', value: 'arbol' },
  { label: 'Chip', value: 'chip' },
  { label: 'Web', value: 'web' },
  { label: 'Datos', value: 'datos' }
]
const colores: ColorMateria[] = [1, 2, 3, 4, 5]

const estado = reactive({
  nombre: props.materia?.nombre ?? '',
  etiqueta: props.materia?.etiqueta ?? '',
  descripcion: props.materia?.descripcion ?? '',
  icono: props.materia?.icono ?? 'codigo' as ClaveIconoMateria,
  color: props.materia?.color ?? 1 as ColorMateria
})
const direccion = computed(() => props.materia?.slug ?? slugificar(estado.nombre))
const enviando = ref(false)

async function guardar() {
  enviando.value = true
  try {
    if (props.materia) {
      await $fetch(`/api/admin/materias/${props.materia.slug}`, { method: 'PUT', body: estado })
    } else {
      await $fetch('/api/admin/materias', { method: 'POST', body: estado })
    }
    emit('guardado')
  } catch (e) {
    await manejarError(e)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <UForm
    :state="estado"
    class="space-y-5"
    @submit="guardar"
  >
    <UFormField
      label="Nombre"
      name="nombre"
      :help="direccion ? `Dirección: /materias/${direccion}` : undefined"
      required
    >
      <UInput
        v-model="estado.nombre"
        class="w-full"
        placeholder="Estructura de datos"
        required
        maxlength="80"
      />
    </UFormField>

    <UFormField
      label="Etiqueta"
      name="etiqueta"
      help="Una palabra corta sobre el nombre, como «Electiva II». Puede quedar vacía."
    >
      <UInput
        v-model="estado.etiqueta"
        class="w-full"
        maxlength="40"
      />
    </UFormField>

    <UFormField
      label="Descripción"
      name="descripcion"
    >
      <UTextarea
        v-model="estado.descripcion"
        class="w-full"
        :rows="3"
        maxlength="200"
      />
    </UFormField>

    <div class="grid gap-5 sm:grid-cols-2">
      <UFormField
        label="Icono"
        name="icono"
      >
        <USelect
          v-model="estado.icono"
          class="w-full"
          :items="iconos"
        />
      </UFormField>

      <UFormField
        label="Color"
        name="color"
      >
        <div
          class="flex items-center gap-3"
          role="group"
          aria-label="Color de la materia"
        >
          <button
            v-for="c in colores"
            :key="c"
            type="button"
            class="size-8 rounded-full focus-visible:outline-2 focus-visible:outline-focus"
            :class="[CLASES_MATERIA[c].relleno, estado.color === c ? 'outline-2 outline-offset-2 outline-ink' : '']"
            :aria-label="`Color ${c}`"
            :aria-pressed="estado.color === c"
            @click="estado.color = c"
          />
        </div>
      </UFormField>
    </div>

    <div
      class="flex items-center gap-3 rounded-lg px-4 py-3"
      :class="CLASES_MATERIA[estado.color].fondo"
    >
      <span
        class="flex size-10 items-center justify-center rounded-full bg-surface-card"
        :class="CLASES_MATERIA[estado.color].texto"
      >
        <BaseIcono :nombre="estado.icono" />
      </span>
      <span
        class="text-label"
        :class="CLASES_MATERIA[estado.color].texto"
      >{{ estado.nombre || 'Así se verá la materia' }}</span>
    </div>

    <div class="flex justify-end">
      <UButton
        type="submit"
        :label="materia ? 'Guardar cambios' : 'Crear materia'"
        :loading="enviando"
      />
    </div>
  </UForm>
</template>
