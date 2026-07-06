// Orden de llamada de la ceremonia: Z primero, A al final (AA/BB antes que Z si existen).
// Dentro de una fila, el número de asiento es el único criterio (ascendente).
export function rowValue(fila) {
  let v = 0;
  for (const ch of (fila || '').toUpperCase()) {
    const code = ch.charCodeAt(0) - 64; // A=1 ... Z=26
    if (code >= 1 && code <= 26) v = v * 26 + code;
  }
  return v;
}

export function seatOrder(a, b) {
  const rv = rowValue(b.fila) - rowValue(a.fila);
  if (rv !== 0) return rv;
  return (a.numero || 0) - (b.numero || 0);
}

export function sortedStudents(students) {
  return [...students].sort(seatOrder);
}
