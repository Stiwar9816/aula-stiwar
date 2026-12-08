# Auloteca

Biblioteca de presentaciones de clase y ponencias para Ingeniería de Sistemas (Uniclaretiana), creada por **Stiwar Asprilla**. Combina un sitio público para que los estudiantes consulten clases, materiales de apoyo y ponencias en cualquier momento, con un panel privado (`/admin`) para gestionar y publicar el contenido.

## Qué incluye

- **Sitio público:** portada con acceso rápido a la última clase abierta en el navegador, publicaciones recientes, catálogo de materias ordenadas, detalle por materia con materiales de apoyo agrupados por clase, sección de ponencias (`/ponencias`) y modo claro/oscuro.
- **Buscador global (`/buscar` y `⌘K` / `/`):** busca sobre materias, clases, ponencias y archivos adjuntos publicados.
- **Presentaciones aisladas (`/p/<materia>/<n>/` y `/p/ponencias/<slug>/`):** archivos HTML autocontenidos (hasta 4 MB) servidos con `Content-Security-Policy: sandbox allow-scripts`, `ETag` y caché CDN (`s-maxage=60`), de modo que los scripts propios de cada presentación corren aislados de la sesión del sitio.
- **Materiales de apoyo (`/a/<id>/<nombre>`):** hasta 30 archivos adjuntos por clase (4 MB máximo por archivo; se bloquean ejecutables).
- **Miniaturas y Open Graph (`/m/<materia>/<n>.jpg` y `/m/ponencias/<slug>.jpg`):** al guardar una presentación en el panel se genera una miniatura JPEG en el navegador (`html-to-image`) que se usa en tarjetas y enlaces compartidos.
- **Panel de administración (`/admin`):**
  - Sesión cifrada (`nuxt-auth-utils`) con comparación de credenciales en tiempo constante y bloqueo temporal tras 5 intentos fallidos en 15 minutos.
  - Gestión y reordenamiento de materias, editor de clases y ponencias (`borrador` / `publicada`) con validación HTML y vista previa.
  - **Mantenimiento (`/admin/mantenimiento`):** descarga de copia de seguridad completa en `.zip` (`/api/admin/copia`) y generación en lote de miniaturas faltantes.

## Stack tecnológico

- **Framework y UI:** Nuxt 4, Nuxt UI 4 (Tailwind CSS 4), Nuxt Image, iconos Lucide (`@iconify-json/lucide` incrustados en local).
- **SEO y métricas:** `@nuxtjs/seo` (`sitemap.xml` dinámico, `robots.txt`, datos estructurados Schema.org) y `@vercel/speed-insights`.
- **Base de datos:** Drizzle ORM sobre PostgreSQL — **Neon** (`@neondatabase/serverless`) en producción y **PGlite** (`@electric-sql/pglite`) en local cuando no hay `DATABASE_URL`.
- **Pruebas y calidad:** Vitest, ESLint (`@nuxt/eslint` + `eslint-plugin-better-tailwindcss`) y `vue-tsc`.

## Cómo arrancar en local

Requiere **Node.js 22 o superior** y **pnpm 12**.

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

### Desarrollo sin Neon

Si `DATABASE_URL` está vacía, el servidor crea automáticamente una base PostgreSQL local en `.data/pglite`, aplica las migraciones de `server/db/migraciones/` y la siembra con materias, clases y ponencias de muestra (`server/plugins/sembrar-dev.ts`). Para empezar desde cero, borra la carpeta `.data/`.

Para entrar al panel (`/admin`) en local:

```bash
cp .env.example .env
```

Completa `NUXT_ADMIN_EMAIL`, `NUXT_ADMIN_PASSWORD` y `NUXT_APP_SECRET` en `.env` (para desarrollo sirven valores de prueba).

### Comandos útiles

| Comando                           | Para qué                                                                |
| --------------------------------- | ----------------------------------------------------------------------- |
| `pnpm dev`                        | Servidor de desarrollo en `http://localhost:3000`                       |
| `pnpm test`                       | Ejecuta pruebas unitarias y de integración (`vitest run`)               |
| `pnpm lint`                       | Revisa código y reglas de estilos/tokens con ESLint                     |
| `pnpm typecheck`                  | Verificación de tipos con `nuxt typecheck`                              |
| `pnpm build`                      | Compila la aplicación igual que en Vercel                               |
| `pnpm preview`                    | Sirve localmente la compilación de producción                           |
| `pnpm db:generar`                 | Genera nuevas migraciones de Drizzle a partir de `server/db/esquema.ts` |
| `pnpm db:migrar`                  | Aplica las migraciones pendientes contra `DATABASE_URL`                 |
| `pnpm db:restaurar <archivo.zip>` | Restaura una copia de seguridad descargada desde el panel               |

## Variables de entorno

| Variable              | Obligatoria en prod | Para qué                                                                                                  |
| --------------------- | ------------------- | --------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`        | Sí                  | Cadena de conexión de Neon (usa la URL con `-pooler`). Vacía en local para usar `.data/pglite`.           |
| `NUXT_APP_SECRET`     | Sí                  | Secreto para cifrar la cookie de sesión (mínimo 32 caracteres; genera uno con `openssl rand -base64 32`). |
| `NUXT_ADMIN_EMAIL`    | Sí                  | Correo de acceso al panel `/admin`.                                                                       |
| `NUXT_ADMIN_PASSWORD` | Sí                  | Clave del panel. Debe ser larga y única.                                                                  |
| `NUXT_SITE_URL`       | No                  | URL pública para SEO y sitemap (en Vercel se detecta automáticamente).                                    |

## Base de datos y copias de seguridad

### Configurar Neon por primera vez

1. Crea un proyecto en [neon.com](https://neon.com) en la región más cercana a tu despliegue de Vercel (por defecto `iad1`).
2. Copia la cadena de conexión con `-pooler` y configúrala como `DATABASE_URL` en Vercel (Production y Preview) y en `.env` si necesitas ejecutar comandos contra ella.
3. Crea las tablas ejecutando una vez:

```bash
DATABASE_URL="<cadena-neon-pooler>" pnpm db:migrar
```

### Respaldar y restaurar datos

Desde **Mantenimiento** (`/admin/mantenimiento`) puedes descargar un archivo `.zip` con todas las materias, clases (incluidos borradores), ponencias y adjuntos. Para restaurarlo sobre una base de datos apuntada por `DATABASE_URL` en `.env`:

```bash
pnpm db:restaurar ruta/a/la-copia.zip
```

La restauración crea o actualiza los registros contenidos en el `.zip` sin eliminar contenido adicional ya existente. Como las miniaturas no viajan dentro del `.zip`, después entra a **Mantenimiento** y pulsa **Generar las que faltan**.

### Verificación rápida tras desplegar

- La portada carga en modo claro y oscuro sin desbordes en móvil; `/diseno` y `/diseno/panel` devuelven `404`.
- `/robots.txt` bloquea `/admin`, `/diseno` y `/buscar`, y `/sitemap.xml` lista materias, clases y ponencias publicadas.
- Un borrador solicitado por URL directa (`/p/<materia>/<n>/`) responde `404`.
- Una presentación publicada devuelve `content-security-policy: sandbox allow-scripts` y `cache-control: public, s-maxage=60, stale-while-revalidate=60`.
- `/admin` sin sesión redirige a `/admin/login`; `/api/admin/materias` sin sesión responde `401`.
- Tras 5 intentos de login fallidos desde la misma IP en 15 minutos, `/api/auth/login` responde `429`.

## Estructura del proyecto

```text
app/
  assets/css/
    tokens.css          Tokens de diseño: color, tipografía, espaciado, radios y sombras
    tema.css            Conecta los tokens con Tailwind CSS 4 y Nuxt UI
    main.css            Punto de entrada CSS
  components/
    base/               Piezas base (Icono)
    marca/              Identidad visual (MarcaLogo, MarcaArco)
    comun/              Compartidos entre sitio público y panel
    publico/            Componentes del sitio público (Hero, Buscador, TarjetaMateria…)
    panel/              Componentes del panel (FormularioClase, SubidaHtml, Adjuntos, VistaPrevia…)
  composables/          useUltimaClase, useAdminApi, useMiniaturas
  layouts/              default (público), panel y acceso
  middleware/           admin.global.ts (protección de rutas /admin)
  pages/                Portada, /materias/[slug], /ponencias, /buscar, /diseno/* y /admin/*
  utils/                iconos.ts (catálogo único de iconos) y materia-color.ts
server/
  api/                  Endpoints públicos, de autenticación (/api/auth) y privados (/api/admin)
  db/                   Esquema Drizzle (esquema.ts) y migraciones SQL
  middleware/           admin.ts (exige sesión en /api/admin/*)
  plugins/              sembrar-dev.ts (datos de muestra solo en dev sin DATABASE_URL)
  routes/               Entrega aislada de presentaciones (/p/*), miniaturas (/m/*) y adjuntos (/a/*)
  utils/                Repositorio, acceso, copias ZIP, validación y utilidades HTTP
shared/
  schemas/              Esquemas Zod compartidos
  types/                Tipos de dominio (Materia, Presentacion, Ponencia, Adjunto…)
  utils/                SITIO, validación de HTML/adjuntos, búsqueda, fechas, portada y semilla
scripts/                restaurar-copia.ts (CLI de restauración desde ZIP)
tests/                  Pruebas unitarias e integración con Vitest
public/                 Activos estáticos (foto docente, iconos, marca, og-default.jpg, vendor/)
docs/superpowers/       Especificaciones y planes de diseño
```

> En Nuxt, el nombre de la subcarpeta de `components/` actúa como prefijo: `components/publico/Hero.vue` se usa como `<PublicoHero>`.

## Convenciones del proyecto

- **Estilos y tokens:** cualquier nuevo color, tamaño, radio o sombra se define en `app/assets/css/tokens.css` y se mapea en `app/assets/css/tema.css`. En componentes solo se usan clases semánticas (`bg-surface-card`, `text-ink-muted`, `text-title-2`, `rounded-lg`, `shadow-card`); ESLint bloquea colores crudos de paleta (`no-palette-colors`).
- **Iconos:** siempre mediante el catálogo semántico `app/utils/iconos.ts` (`<BaseIcono nombre="borrar" />` o `:icon="ICONOS.borrar"`). No se escriben clases `i-lucide-*` fuera de ese archivo.
- **Textos e identidad:** nombre, autor, rol y redes base viven centralizados en `shared/utils/sitio.ts`.
- **Enlaces a presentaciones:** las rutas `/p/<materia>/<n>/` y `/p/ponencias/<slug>/` se sirven como documentos independientes fuera de la SPA; deben enlazarse con `<a href>` nativo, nunca con `<NuxtLink>`.
