export const SERVICIOS = {
  rafaga_basica: 'Ráfaga básica',
  rafaga_completa: 'Ráfaga completa',
  ceremonia_completa: 'Ceremonia completa',
};

export function initials(s) {
  return ((s.nombre || '?')[0] || '?').toUpperCase() + ((s.apellido || '')[0] || '').toUpperCase();
}
