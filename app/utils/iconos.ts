/**
 * Único catálogo de iconos del sitio. Todo el proyecto usa nombres con sentido
 * («borrar», «subir»), nunca el nombre de la librería. Para cambiar un icono,
 * o toda la librería, se cambia aquí y en ningún otro sitio.
 *
 * Librería: Lucide (@iconify-json/lucide, instalada en local: no hay peticiones
 * a internet en tiempo de ejecución).
 */
export const ICONOS = {
  // Materias
  codigo: 'i-lucide-code-xml',
  arbol: 'i-lucide-network',
  chip: 'i-lucide-cpu',
  web: 'i-lucide-globe',
  datos: 'i-lucide-database',

  // Contenido
  presentacion: 'i-lucide-presentation',
  ponencia: 'i-lucide-mic',
  materia: 'i-lucide-book-open',
  lista: 'i-lucide-list',
  archivo: 'i-lucide-file-code',
  borrador: 'i-lucide-file-pen',
  calendario: 'i-lucide-calendar',
  adjunto: 'i-lucide-paperclip',
  video: 'i-lucide-circle-play',
  reproducir: 'i-lucide-play',
  descargar: 'i-lucide-download',
  copia: 'i-lucide-hard-drive-download',
  imagen: 'i-lucide-image',
  nueva: 'i-lucide-sparkles',

  // Acciones
  buscar: 'i-lucide-search',
  flecha: 'i-lucide-arrow-right',
  volver: 'i-lucide-arrow-left',
  subir: 'i-lucide-upload',
  mas: 'i-lucide-plus',
  editar: 'i-lucide-pencil',
  borrar: 'i-lucide-trash',
  ver: 'i-lucide-eye',
  ocultar: 'i-lucide-eye-off',
  publicar: 'i-lucide-send',
  copiar: 'i-lucide-copy',
  enlace: 'i-lucide-link',
  externo: 'i-lucide-external-link',
  confirmar: 'i-lucide-check',
  cerrar: 'i-lucide-x',
  reordenar: 'i-lucide-grip-vertical',

  // Estado
  info: 'i-lucide-info',
  exito: 'i-lucide-circle-check',
  alerta: 'i-lucide-triangle-exclamation-point',
  error: 'i-lucide-circle-exclamation-point',
  cargando: 'i-lucide-loader-circle',

  // Interfaz
  menu: 'i-lucide-menu',
  luna: 'i-lucide-moon',
  sol: 'i-lucide-sun',
  salir: 'i-lucide-log-out',
  usuario: 'i-lucide-user',
  candado: 'i-lucide-lock',
  ajustes: 'i-lucide-settings',
  panel: 'i-lucide-layout-dashboard',
  arriba: 'i-lucide-arrow-up',
  abajo: 'i-lucide-arrow-down',

  // Beneficios
  reloj: 'i-lucide-clock',
  celular: 'i-lucide-smartphone',
  abierto: 'i-lucide-lock-open',
  actualizar: 'i-lucide-refresh-cw',
  herramienta: 'i-lucide-wrench'
} as const satisfies Record<string, `i-lucide-${string}`>

export type NombreIcono = keyof typeof ICONOS
