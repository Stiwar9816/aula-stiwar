<script setup lang="ts">
definePageMeta({ layout: 'acceso' })
useSeoMeta({ title: 'Entrar al panel', robots: 'noindex' })

const { fetch: leerSesion } = useUserSession()
const estado = reactive({ correo: '', clave: '' })
const verClave = ref(false)
const error = ref('')
const enviando = ref(false)

async function entrar() {
  error.value = ''
  enviando.value = true
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: estado })
    await leerSesion()
    await navigateTo('/admin')
  } catch (e) {
    error.value = (e as { statusMessage?: string, data?: { statusMessage?: string } }).data?.statusMessage
      ?? 'No se pudo entrar. Intenta de nuevo.'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <UForm
    :state="estado"
    class="space-y-5"
    @submit="entrar"
  >
    <div>
      <h1 class="text-title-1 text-ink">
        Acceso al panel
      </h1>
      <p class="mt-2 text-body text-ink-muted">
        Inicia sesión con tu correo y tu clave para administrar el contenido.
      </p>
    </div>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      :icon="ICONOS.alerta"
      :description="error"
    />

    <UFormField
      label="Correo"
      name="correo"
    >
      <UInput
        v-model="estado.correo"
        type="email"
        autocomplete="username"
        required
        size="xl"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Clave"
      name="clave"
    >
      <UInput
        v-model="estado.clave"
        :type="verClave ? 'text' : 'password'"
        autocomplete="current-password"
        required
        size="xl"
        class="w-full"
        :ui="{ trailing: 'pe-1' }"
      >
        <template #trailing>
          <UButton
            color="neutral"
            variant="link"
            size="sm"
            :icon="verClave ? ICONOS.ocultar : ICONOS.ver"
            :aria-label="verClave ? 'Ocultar la clave' : 'Mostrar la clave'"
            :aria-pressed="verClave"
            @click="verClave = !verClave"
          />
        </template>
      </UInput>
    </UFormField>

    <UButton
      type="submit"
      label="Entrar"
      size="xl"
      block
      :loading="enviando"
    />
  </UForm>
</template>
