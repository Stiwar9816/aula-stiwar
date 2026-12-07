# Aula Stiwar

Sitio donde publico las presentaciones de mis clases de Ingeniería de Sistemas, para que los estudiantes las abran cuando quieran. Tiene una parte pública y un panel privado para subirlas.

Hecho con Nuxt 4, Nuxt UI (Tailwind CSS 4) y Nuxt Image. Los iconos son de Lucide. Los datos irán en Neon (Postgres) y el sitio se despliega en Vercel.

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

Sin `DATABASE_URL`, el sitio usa una base local en `.data/` y la llena con materias y clases de muestra, así que no necesitas Neon para desarrollar. Para entrar al panel en local, copia `.env.example` a `.env` y pon un correo y una clave de prueba en `NUXT_ADMIN_EMAIL` y `NUXT_ADMIN_PASSWORD`; el panel está en `/admin`. Para empezar de cero, borra la carpeta `.data/`.

En desarrollo hay una guía de diseño en `/diseno` (sitio público) y `/diseno/panel` (panel). No existe en producción.

## Subir el proyecto a GitHub

El repositorio local todavía no tiene ningún commit. Desde la carpeta del proyecto:

```bash
git branch -M main
git add .
git status                      # revisa que no aparezcan .env, node_modules ni .data
git commit -m "Primera versión: portada, materias y guía de diseño"
```

Después, una de estas dos formas:

- Con la CLI de GitHub: `gh repo create aula-stiwar --private --source=. --push`
- Desde la web: crea un repositorio vacío llamado `aula-stiwar` en github.com (sin README ni licencia) y ejecuta lo que GitHub te indica:
  `git remote add origin git@github.com:<tu-usuario>/aula-stiwar.git` y `git push -u origin main`

Déjalo privado mientras armas el panel. Los datos y las claves nunca van al repositorio: `.env` y `.data/` ya están en `.gitignore`.

## Desplegar en Vercel

1. En vercel.com entra con tu cuenta de GitHub y elige **Add New → Project**. Importa `aula-stiwar`.
2. Vercel detecta Nuxt solo. No cambies el comando de build ni la carpeta de salida. En **Settings → General → Node.js Version** deja 22.x.
3. Antes del primer despliegue, en **Environment Variables** agrega las que correspondan a la etapa en que estés (tabla de abajo).
4. Pulsa **Deploy**. Cada `git push` a `main` publica en producción. Las demás ramas generan una vista previa con su propia dirección.
5. Si quieres un dominio propio, se agrega en **Settings → Domains**. Mientras tanto vale la dirección `*.vercel.app`; ponla en `NUXT_SITE_URL` si el SEO no la detecta bien.

### Variables de entorno

| Variable | Desde qué etapa | Para qué |
| --- | --- | --- |
| `NUXT_SITE_URL` | Ya | Dirección pública para SEO y mapa del sitio. Opcional en Vercel. |
| `DATABASE_URL` | Capa de datos | Cadena de conexión de Neon. Usa la que trae `-pooler`. |
| `NUXT_APP_SECRET` | Inicio de sesión | Texto aleatorio con el que se cifra la sesión (32 caracteres o más). Genera uno con `openssl rand -base64 32`. Sin él, el panel responde error. |
| `NUXT_ADMIN_EMAIL` | Inicio de sesión | Correo con el que entro al panel. |
| `NUXT_ADMIN_PASSWORD` | Inicio de sesión | Clave del panel. Larga, que no uses en otro sitio. |

Un cambio en las variables solo se aplica a los despliegues nuevos: después de editarlas, vuelve a desplegar.

### Crear la base en Neon (cuando llegue la capa de datos)

1. En neon.com crea un proyecto en la región más cercana a la de Vercel (por defecto, Washington, `iad1`).
2. Copia la cadena de conexión con pooler y guárdala como `DATABASE_URL` en Vercel (Production y Preview) y en tu `.env` local si quieres probar contra Neon.
3. Crea las tablas una sola vez: `DATABASE_URL="<cadena>" pnpm db:migrar`.

No hace falta mantener la base despierta: Neon la pausa sola y no pierde datos. La portada se regenera cada 5 minutos, así que la base solo se despierta cuando esa copia caduca.

## Validar en producción etapa por etapa

Después de cada despliegue, abre la dirección de Vercel y revisa lo de esa etapa. Si algo falla, el registro está en **Vercel → Deployments → el despliegue → Logs** (build) o **Logs** del proyecto (ejecución).

**Ahora (portada, sin base de datos)**
- La portada carga, con la foto, la tipografía y los beneficios; en claro y en oscuro.
- No aparecen "Publicadas hace poco" ni "Sigue con…" (en producción no hay clases falsas).
- `/diseno` y `/diseno/panel` responden 404.
- `/robots.txt` bloquea `/admin` y `/sitemap.xml` abre.
- En el celular, la portada se ve completa y sin desborde.

**Capa de datos**
- La portada muestra las clases que siembres y la lista de una materia (`/materias/<slug>`) coincide con la base.
- `curl -I https://<sitio>/p/<materia>/1/` devuelve `content-security-policy: sandbox allow-scripts` y `cache-control` con `s-maxage=300`. La segunda petición trae `x-vercel-cache: HIT`.
- Un borrador pedido por URL responde 404.

**Inicio de sesión y panel**
- `/admin` sin sesión lleva a `/admin/login`; `curl -i https://<sitio>/api/admin/materias` responde 401.
- Una clave mala muestra el error y, tras cinco intentos, el bloqueo temporal.
- Crear una materia, subir un HTML, publicarlo y abrirlo desde una ventana de incógnito.
- Pasar la clase a borrador y comprobar que, pasados unos 5 minutos, ya no se abre.
- Subir un archivo de más de 4 MB o que no sea HTML: mensaje claro y nada guardado.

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
  composables/      useUltimaClase (última clase abierta, en el navegador) y useAdminApi (panel)
  middleware/       admin.global.ts: lleva al login si no hay sesión
  pages/admin/      Panel: login, resumen, materias y clases
server/
  api/              Públicas (materias) y privadas (api/admin, api/auth)
  routes/p/         Entrega las presentaciones publicadas
  db/               Esquema de Drizzle y migraciones
  utils/            Consultas (repositorio), acceso y validación del formulario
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

El nombre de la carpeta es el prefijo del componente: `components/publico/Hero.vue` se usa como `<PublicoHero>`.

## Reglas para no perder la coherencia

- **Estilos.** Un valor nuevo de color, tamaño, radio o sombra se agrega en `tokens.css` y se expone en `tema.css`. En los componentes solo se usan las clases que salen de ahí (`bg-surface-card`, `text-ink-muted`, `text-title-2`, `rounded-lg`, `shadow-card`). El lint rechaza los colores de paleta de Tailwind (`text-green-500`).
- **Iconos.** Se pide siempre por nombre con sentido: `<BaseIcono nombre="borrar" />` o `:icon="ICONOS.borrar"`. Nunca se escribe `i-lucide-…` fuera de `app/utils/iconos.ts`. Los iconos internos de Nuxt UI usan el mismo catálogo (`app.config.ts`).
- **Textos del sitio.** El nombre, el autor y las descripciones están en `shared/utils/sitio.ts`.
- **Enlaces a las clases.** Las presentaciones viven en `/p/<materia>/<n>/` y corren aisladas. Se enlazan con `<a href>` normal, nunca con el router del cliente.

## Estado

Construido: portada, materias, clases servidas desde la base, inicio de sesión y panel de administración (materias, clases, subida de HTML con vista previa). El plan está en `docs/superpowers/plans/2026-12-07-admin-neon.md`. Falta desplegar con Neon y hacer la verificación de producción de arriba (tarea 8 del plan).
