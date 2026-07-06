import { useState } from 'react';

const POINTER_KEY = 'lexium-pointer-index';

// El modo "Siguiente en fila" NO se sincroniza entre dispositivos: cada persona
// navega su propia posición de forma independiente (decisión de producto explícita).
export function usePointer() {
  const [pointerIndex, setPointerIndexState] = useState(() => {
    const raw = localStorage.getItem(POINTER_KEY);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  });

  function setPointerIndex(value) {
    setPointerIndexState(value);
    localStorage.setItem(POINTER_KEY, String(value));
  }

  return [pointerIndex, setPointerIndex];
}
