export const SERVICIOS = {
  rafaga_basica: 'Ráfaga básica',
  rafaga_completa: 'Ráfaga completa',
  ceremonia_completa: 'Ceremonia completa',
};

export function initials(s) {
  return ((s.nombre || '?')[0] || '?').toUpperCase() + ((s.apellido || '')[0] || '').toUpperCase();
}

// Quién capturó el registro (cambia según el evento).
export const REGISTRADORES = {
  dany: 'Dany',
  tania: 'Tania',
};

// Días de ceremonia. Los registros sin día (ej. eventos anteriores) quedan en "Otros".
export const DIAS = [
  { key: '2026-12-17', label: '17 dic' },
  { key: '2026-12-18', label: '18 dic' },
];
export const DIA_OTROS = 'otros';

export function diaDe(s) {
  return DIAS.some((d) => d.key === s.dia) ? s.dia : DIA_OTROS;
}

// Viene del Ops Dashboard (confirmed_status): full / advance / gifted.
export const PAGO_ESTADO = {
  anticipo: 'Debe 50%',
  liquidado: 'Liquidado',
  cortesia: 'Cortesía',
};

export function pagoEstadoLabel(s) {
  if (s.pagoEstado === 'anticipo' && s.pagoDebe) {
    return `Debe $${Number(s.pagoDebe).toLocaleString('es-MX')}`;
  }
  return PAGO_ESTADO[s.pagoEstado] || s.pagoEstado;
}

// Link de WhatsApp para un número escrito como venga (con espacios, +52, etc.).
// Números de 10 dígitos se asumen de México (+52).
export function waLink(tel) {
  const d = (tel || '').replace(/\D/g, '');
  if (d.length < 10) return null;
  const num = d.length === 10 ? `52${d}` : d;
  return `https://wa.me/${num}`;
}
