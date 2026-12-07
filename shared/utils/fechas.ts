/** «2026-03-14» → «14 mar 2026». Evita el desfase de zona horaria al no usar UTC. */
export function fechaCorta(iso: string): string {
  const [anio, mes, dia] = iso.split('-').map(Number)
  if (!anio || !mes || !dia) return iso
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(anio, mes - 1, dia))
    .replace(/\./g, '')
}
