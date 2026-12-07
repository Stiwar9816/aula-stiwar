# Aula Stiwar

Sitio donde publico las presentaciones de mis clases de Ingeniería de Sistemas, para que los estudiantes las abran cuando quieran. Tiene una parte pública y un panel privado para subirlas.

## Cómo arrancar

Requiere Node 22 o más nuevo y pnpm 12.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # pruebas de la lógica (Vitest)
pnpm lint
pnpm typecheck
pnpm build        # igual que en Vercel
```

## Desplegar en Vercel

### Variables de entorno

| Variable                | Desde qué etapa  | Para qué                                                                          |
| ----------------------- | ---------------- | --------------------------------------------------------------------------------- |
| `NUXT_SITE_URL`         | Ya               | Dirección pública para SEO y mapa del sitio. Opcional en Vercel.                  |
| `DATABASE_URL`          | Capa de datos    | Cadena de conexión de Neon. Usa la que trae `-pooler`.                            |
| `NUXT_SESSION_PASSWORD` | Inicio de sesión | Texto aleatorio de 32 caracteres o más. Genera uno con `openssl rand -base64 32`. |
| `NUXT_ADMIN_EMAIL`      | Inicio de sesión | Correo con el que entro al panel.                                                 |
| `NUXT_ADMIN_PASSWORD`   | Inicio de sesión | Clave del panel. Larga, que no uses en otro sitio.                                |

## Cómo está organizado

```
app/
  assets/css/
    tokens.css      Todos los valores: color, tipografía, espaciado, radios, sombras
    tema.css        Conecta los tokens con Tailwind y con Nuxt UI (sin valores nuevos)
    main.css        Une todo
  components/
    base/           Piezas mínimas (BaseIcono)
    marca/          Identidad (MarcaLogo, MarcaArco)
    comun/          Se usan en el sitio y en el panel
    publico/        Solo del sitio público
    panel/          Solo del panel
  composables/      useUltimaClase (recuerda la última clase abierta, en el navegador)
  layouts/          default (público) y panel
  utils/
    iconos.ts       Catálogo único de iconos
shared/
  types/            Materia, Presentacion
  utils/            Reglas puras con sus pruebas (portada), SITIO, fechas, datos de muestra
docs/superpowers/
  specs/            Qué se construye y por qué
  plans/            Pasos de construcción, tarea por tarea
```

## Reglas para no perder la coherencia

- **Estilos.** Un valor nuevo de color, tamaño, radio o sombra se agrega en `tokens.css` y se expone en `tema.css`. En los componentes solo se usan las clases que salen de ahí (`bg-surface-card`, `text-ink-muted`, `text-title-2`, `rounded-lg`, `shadow-card`). El lint rechaza los colores de paleta de Tailwind (`text-green-500`).
- **Iconos.** Se pide siempre por nombre con sentido: `<BaseIcono nombre="borrar" />` o `:icon="ICONOS.borrar"`. Nunca se escribe `i-lucide-…` fuera de `app/utils/iconos.ts`. Los iconos internos de Nuxt UI usan el mismo catálogo (`app.config.ts`).
- **Textos del sitio.** El nombre, el autor y las descripciones están en `shared/utils/sitio.ts`.
- **Enlaces a las clases.** Las presentaciones viven en `/p/<materia>/<n>/` y corren aisladas. Se enlazan con `<a href>` normal, nunca con el router del cliente.
