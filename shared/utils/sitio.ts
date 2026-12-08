/** Datos del sitio en un solo lugar. Se usan en la cabecera, el pie y el SEO. */
export const SITIO = {
  nombre: 'Auloteca',
  lema: 'Biblioteca de presentaciones',
  autor: 'Stiwar Asprilla',
  rol: 'Ingeniero de Sistemas y especialista en seguridad de la información',
  programa: 'Ingeniería de Sistemas · Uniclaretiana',
  descripcion: 'Presentaciones de las clases de Ingeniería de Sistemas de Stiwar Asprilla, ordenadas por materia y disponibles para consultar cuando las necesites.',
  /**
   * Redes del pie de página. Un enlace vacío no se muestra. Se pueden cambiar sin tocar el código
   * con NUXT_PUBLIC_REDES_LINKEDIN, NUXT_PUBLIC_REDES_GITHUB y NUXT_PUBLIC_REDES_CORREO.
   */
  redes: {
    github: 'https://github.com/Stiwar9816',
    linkedin: 'https://www.linkedin.com/in/stiwar-asprilla/',
    correo: ''
  }
} as const
