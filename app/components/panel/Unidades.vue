<script setup lang="ts">
const props = defineProps<{
  materia: Materia
  /** Las clases de la materia, para contar cuántas tiene cada unidad. */
  clases: Presentacion[]
}>()
const emit = defineEmits<{ cambio: [] }>()

const { manejarError, avisar } = useAdminApi()

// Las declaradas, en su orden, y después las que solo existen en alguna clase.
const lista = computed(() => {
  const declaradas = props.materia.unidades ?? []
  const sueltas = [...new Set(props.clases.map(c => c.unidad).filter((u): u is string => !!u))].filter(u => !declaradas.includes(u))
  return [...declaradas, ...sueltas]
})
const cuantas = (nombre: string) => props.clases.filter(c => c.unidad === nombre).length

const nueva = ref('')
const guardando = ref(false)
const editando = ref<string>()
const nombreEditado = ref('')
const quitando = ref<string>()

async function guardarLista(unidades: string[]) {
  guardando.value = true
  try {
    await $fetch(`/api/admin/materias/${props.materia.slug}`, { method: 'PUT', body: { unidades } })
    emit('cambio')
    return true
  } catch (e) {
    await manejarError(e)
    return false
  } finally {
    guardando.value = false
  }
}

async function agregar() {
  const nombre = nueva.value.trim()
  if (!nombre) return
  if (lista.value.some(u => u.toLowerCase() === nombre.toLowerCase())) {
    await manejarError(new Error('Ya hay una unidad con ese nombre.'))
    return
  }
  if (await guardarLista([...lista.value, nombre])) {
    nueva.value = ''
    avisar('Unidad agregada')
  }
}

async function mover(i: number, delta: -1 | 1) {
  const copia = [...lista.value]
  const [u] = copia.splice(i, 1)
  copia.splice(i + delta, 0, u!)
  await guardarLista(copia)
}

function empezarEdicion(nombre: string) {
  editando.value = nombre
  nombreEditado.value = nombre
}

async function renombrar() {
  const de = editando.value
  const a = nombreEditado.value.trim()
  if (!de) return
  if (!a || a === de) {
    editando.value = undefined
    return
  }
  guardando.value = true
  try {
    await $fetch(`/api/admin/materias/${props.materia.slug}/unidades`, { method: 'POST', body: { accion: 'renombrar', de, a } })
    editando.value = undefined
    emit('cambio')
    avisar('Unidad renombrada')
  } catch (e) {
    await manejarError(e)
  } finally {
    guardando.value = false
  }
}

async function quitar() {
  const nombre = quitando.value
  if (!nombre) return
  guardando.value = true
  try {
    await $fetch(`/api/admin/materias/${props.materia.slug}/unidades`, { method: 'POST', body: { accion: 'quitar', nombre } })
    quitando.value = undefined
    emit('cambio')
    avisar('Unidad quitada')
  } catch (e) {
    await manejarError(e)
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <section
    class="space-y-4 rounded-lg border border-hairline bg-surface-card p-5 shadow-card"
    aria-label="Unidades de la materia"
  >
    <div>
      <h2 class="text-subtitle text-ink">
        Unidades
      </h2>
      <p class="mt-1 text-small text-ink-muted">
        Crea las unidades antes de subir las clases y elígelas al crear o editar cada una. En el sitio, cada unidad se muestra como un acordeón.
      </p>
    </div>

    <ul
      v-if="lista.length"
      class="flex flex-col gap-2"
    >
      <li
        v-for="(u, i) in lista"
        :key="u"
        class="flex flex-wrap items-center gap-2 rounded-md border border-hairline px-3 py-2"
      >
        <form
          v-if="editando === u"
          class="flex min-w-0 flex-1 items-center gap-2"
          @submit.prevent="renombrar"
        >
          <UInput
            v-model="nombreEditado"
            class="min-w-0 flex-1"
            maxlength="80"
            autofocus
            :aria-label="`Nuevo nombre para ${u}`"
          />
          <UButton
            type="submit"
            label="Guardar"
            size="sm"
            :loading="guardando"
          />
          <UButton
            label="Cancelar"
            size="sm"
            color="neutral"
            variant="ghost"
            @click="editando = undefined"
          />
        </form>
        <template v-else>
          <div class="min-w-0 flex-1">
            <p class="text-label text-ink">
              {{ u }}
            </p>
            <p class="text-small text-ink-muted">
              {{ cuantas(u) === 1 ? '1 clase' : `${cuantas(u)} clases` }}
            </p>
          </div>
          <div class="flex shrink-0 items-center">
            <UButton
              :icon="ICONOS.arriba"
              color="neutral"
              variant="ghost"
              size="sm"
              :disabled="i === 0 || guardando"
              :aria-label="`Subir ${u}`"
              @click="mover(i, -1)"
            />
            <UButton
              :icon="ICONOS.abajo"
              color="neutral"
              variant="ghost"
              size="sm"
              :disabled="i === lista.length - 1 || guardando"
              :aria-label="`Bajar ${u}`"
              @click="mover(i, 1)"
            />
            <UButton
              :icon="ICONOS.editar"
              color="neutral"
              variant="ghost"
              size="sm"
              :aria-label="`Renombrar ${u}`"
              @click="empezarEdicion(u)"
            />
            <UButton
              :icon="ICONOS.borrar"
              color="error"
              variant="ghost"
              size="sm"
              :aria-label="`Quitar ${u}`"
              @click="quitando = u"
            />
          </div>
        </template>
      </li>
    </ul>

    <form
      class="flex items-center gap-2"
      @submit.prevent="agregar"
    >
      <UInput
        v-model="nueva"
        class="min-w-0 flex-1"
        placeholder="Unidad 3: Estructuras de datos"
        maxlength="80"
        aria-label="Nombre de la unidad nueva"
      />
      <UButton
        type="submit"
        label="Agregar"
        :leading-icon="ICONOS.mas"
        :loading="guardando"
      />
    </form>

    <PanelConfirmarBorrado
      :open="!!quitando"
      :titulo="`¿Quitar «${quitando ?? ''}»?`"
      :detalle="`Sus ${quitando ? cuantas(quitando) : 0} clases no se borran: se quedan sin unidad.`"
      :cargando="guardando"
      @update:open="v => { if (!v) quitando = undefined }"
      @confirmar="quitar"
    />
  </section>
</template>
