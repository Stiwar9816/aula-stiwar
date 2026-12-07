/** «2026-03-14» → «14 mar 2026». Evita el desfase de zona horaria al no usar UTC. */
export function fechaCorta(iso: string): string {
  const [anio, mes, dia] = iso.split('-').map(Number)
  if (!anio || !mes || !dia) return iso
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(anio, mes - 1, dia))
    .replace(/\./g, '')
}

/** ¿La fecha (AAAA-MM-DD) cae en los últimos `dias` días, contando hoy? Una fecha futura no cuenta. */
export function esReciente(iso: string, hoy: Date = new Date(), dias = 7): boolean {
  const [anio, mes, dia] = iso.split('-').map(Number)
  if (!anio || !mes || !dia) return false
  const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime()
  const fecha = new Date(anio, mes - 1, dia).getTime()
  const diferencia = Math.round((inicio - fecha) / 86_400_000)
  return diferencia >= 0 && diferencia < dias
}
