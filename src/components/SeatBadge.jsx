export function SeatBadge({ fila, numero, size }) {
  const num = numero !== '' && numero !== null && numero !== undefined
    ? String(numero).padStart(2, '0')
    : '--';
  return (
    <div className={size === 'lg' ? 'seat-badge lg' : 'seat-badge'}>
      <span className="fila">{fila || '?'}</span>
      <span className="num">{num}</span>
    </div>
  );
}
