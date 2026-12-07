/** Materias iniciales. Son textos de muestra; se editarán desde el panel. */
export const MATERIAS_SEMILLA: Materia[] = [
  { slug: 'algoritmos-ii', nombre: 'Algoritmos II', descripcion: 'Análisis de algoritmos y estrategias para resolver problemas.', icono: 'codigo', color: 1, orden: 1 },
  { slug: 'estructura-de-datos', nombre: 'Estructura de datos', descripcion: 'Listas, pilas, colas, árboles y grafos.', icono: 'arbol', color: 2, orden: 2 },
  { slug: 'sistemas-inteligentes', nombre: 'Sistemas inteligentes', descripcion: 'Cómo hacer que un programa decida y aprenda.', icono: 'chip', color: 3, orden: 3 },
  { slug: 'electiva-ii', nombre: 'Desarrollo de sitios web', etiqueta: 'Electiva II', descripcion: 'De la página estática a una aplicación completa.', icono: 'web', color: 4, orden: 4 },
  { slug: 'electiva-iii', nombre: 'Bases de datos NoSQL', etiqueta: 'Electiva III', descripcion: 'Modelos de documentos, claves, columnas y grafos.', icono: 'datos', color: 5, orden: 5 }
]

/** Clases de muestra, solo para ver el diseño mientras se desarrolla. Nunca se publican. */
export const PRESENTACIONES_MUESTRA: Presentacion[] = [
  { materia: 'algoritmos-ii', numero: 1, titulo: 'Qué es un algoritmo y cómo medirlo', resumen: 'Pasos, entradas, salidas y una primera idea de costo.', fecha: '2026-02-10', estado: 'publicada' },
  { materia: 'algoritmos-ii', numero: 2, titulo: 'Recursión y pila de llamadas', resumen: 'Cómo se ejecuta una función que se llama a sí misma.', fecha: '2026-02-24', estado: 'publicada' },
  { materia: 'estructura-de-datos', numero: 1, titulo: 'Listas enlazadas', resumen: 'Nodos, punteros y cuándo conviene una lista.', fecha: '2026-03-03', estado: 'publicada' },
  { materia: 'electiva-ii', numero: 1, titulo: 'Cómo funciona la web', resumen: 'Del navegador al servidor y de vuelta.', fecha: '2026-03-10', estado: 'publicada' },
  { materia: 'electiva-iii', numero: 1, titulo: 'Qué es una base de datos NoSQL', resumen: 'Documentos, claves, columnas y grafos.', fecha: '2026-03-12', estado: 'publicada' },
  { materia: 'sistemas-inteligentes', numero: 1, titulo: 'Agentes y entornos', resumen: 'Percibir, decidir y actuar.', fecha: '2026-04-01', estado: 'borrador' }
]
