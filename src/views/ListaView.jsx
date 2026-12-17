import { useMemo, useState } from 'react';
import { SeatBadge } from '../components/SeatBadge';
import { SERVICIOS, REGISTRADORES, PAGO_ESTADO, initials } from '../lib/constants';

export function ListaView({ list, onEdit }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((s) =>
      (s.nombre + ' ' + s.apellido).toLowerCase().includes(q) ||
      (s.carrera || '').toLowerCase().includes(q) ||
      ((s.fila || '') + s.numero).toLowerCase().includes(q)
    );
  }, [list, query]);

  let lastFila = null;

  return (
    <>
      <input
        className="search-box"
        placeholder="Buscar por nombre, carrera o asiento…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {filtered.length === 0 ? (
        <div className="empty"><div className="big">Sin resultados</div></div>
      ) : (
        filtered.map((s) => {
          const showHeader = s.fila !== lastFila;
          lastFila = s.fila;
          return (
            <div key={s.id}>
              {showHeader && <div className="fila-header">Fila {s.fila || '?'}</div>}
              <div className="list-row" onClick={() => onEdit(s.id)}>
                <div className="thumb"><span className="init">{initials(s)}</span></div>
                <SeatBadge fila={s.fila} numero={s.numero} />
                <div className="info">
                  <div className="name">{s.nombre} {s.apellido}</div>
                  <div className="meta">{s.carrera || 'Sin carrera'} · {SERVICIOS[s.servicio] || ''}
                    {s.registradoPor ? ` · ${REGISTRADORES[s.registradoPor] || s.registradoPor}` : ''}</div>
                  {s.pagoEstado && (
                    <span className={`tag tag-sm estado-${s.pagoEstado}`}>{PAGO_ESTADO[s.pagoEstado] || s.pagoEstado}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
    </>
  );
}
