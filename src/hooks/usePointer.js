import { useEffect, useState } from 'react';

const POINTER_KEY = 'lexium-pointer-index';

function read(key) {
  const raw = localStorage.getItem(key);
  const parsed = raw ? parseInt(raw, 10) : 0;
  return Number.isFinite(parsed) ? parsed : 0;
}

// El modo "Siguiente en fila" NO se sincroniza entre dispositivos: cada persona
// navega su propia posición de forma independiente (decisión de producto explícita).
// Se guarda una posición por día de ceremonia.
export function usePointer(dia) {
  const key = dia ? `${POINTER_KEY}:${dia}` : POINTER_KEY;
  const [pointerIndex, setPointerIndexState] = useState(() => read(key));

  useEffect(() => {
    setPointerIndexState(read(key));
  }, [key]);

  function setPointerIndex(value) {
    setPointerIndexState(value);
    localStorage.setItem(key, String(value));
  }

  return [pointerIndex, setPointerIndex];
}
