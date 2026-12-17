// Orden de llamada de la ceremonia: Z primero, A al final (AA/BB antes que Z si existen).
// Alfabeto en español: la Ñ va entre la N y la O.
// Dentro de una fila, el número de asiento es el único criterio (ascendente).
const ALFABETO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const BASE = ALFABETO.length + 1;

export function rowValue(fila) {
  let v = 0;
  for (const ch of (fila || '').toUpperCase()) {
    const code = ALFABETO.indexOf(ch) + 1; // A=1 ... N=14, Ñ=15, O=16 ... Z=27
    if (code >= 1) v = v * BASE + code;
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
