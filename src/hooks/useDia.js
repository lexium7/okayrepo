import { useState } from 'react';
import { DIAS } from '../lib/constants';

const DIA_KEY = 'lexium-dia';

function hoyMonterrey() {
  // en-CA da formato YYYY-MM-DD
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Monterrey' });
}

// Día que se está viendo. Si hoy es un día de ceremonia, abre en ese;
// si no, en el último que eligió este dispositivo, o en el primero.
export function useDia() {
  const [dia, setDiaState] = useState(() => {
    const hoy = hoyMonterrey();
    if (DIAS.some((d) => d.key === hoy)) return hoy;
    return localStorage.getItem(DIA_KEY) || DIAS[0].key;
  });

  function setDia(value) {
    setDiaState(value);
    localStorage.setItem(DIA_KEY, value);
  }

  return [dia, setDia];
}
