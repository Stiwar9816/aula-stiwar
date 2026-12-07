/** Datos del sitio en un solo lugar. Se usan en la cabecera, el pie y el SEO. */
export const SITIO = {
  nombre: 'Aula Stiwar',
  autor: 'Stiwar Asprilla',
  rol: 'Ingeniero de Sistemas y especialista en seguridad de la información',
  programa: 'Ingeniería de Sistemas · Uniclaretiana',
  descripcion: 'Las presentaciones de mis clases, siempre a mano para los estudiantes.',
  /**
   * Redes del pie de página. Un enlace vacío no se muestra. Se pueden cambiar sin tocar el código
   * con NUXT_PUBLIC_REDES_LINKEDIN, NUXT_PUBLIC_REDES_GITHUB y NUXT_PUBLIC_REDES_CORREO.
   */
  redes: {
    github: 'https://github.com/Stiwar9816',
    linkedin: 'https://www.linkedin.com/in/stiwar-asprilla/'
  }
} as const
