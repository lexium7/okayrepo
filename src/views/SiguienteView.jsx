import { SeatBadge } from '../components/SeatBadge';
import { SERVICIOS, REGISTRADORES, pagoEstadoLabel, waLink, initials } from '../lib/constants';

export function SiguienteView({ list, pointerIndex, setPointerIndex }) {
  if (list.length === 0) {
    return (
      <div className="empty">
        <div className="big">Aún no hay pedidos capturados</div>
        <div>Agrega el primero en la pestaña "Agregar"</div>
      </div>
    );
  }

  const clampedIndex = Math.min(Math.max(pointerIndex, 0), list.length - 1);
  const cur = list[clampedIndex];
  const upcoming = list.slice(clampedIndex + 1, clampedIndex + 3);

  return (
    <>
      <div className="next-card">
        <div className="badge-pos">
          <SeatBadge fila={cur.fila} numero={cur.numero} size="lg" />
        </div>
        <div className="photo-wrap" style={{ marginTop: 20 }}>
          {cur.fotoURL ? (
            <img src={cur.fotoURL} alt={`Outfit de ${cur.nombre}`} />
          ) : (
            <div className="noimg">Sin foto</div>
          )}
        </div>
        <div className="next-name">{cur.nombre} {cur.apellido}</div>
        <div className="next-carrera">{cur.carrera || 'Carrera no especificada'}</div>
        <div className="tag-row">
          <span className="tag">{SERVICIOS[cur.servicio] || cur.servicio}</span>
          {cur.pago && (
            <span className={`tag pago-${cur.pago}`}>{cur.pago === 'tarjeta' ? 'Tarjeta' : 'Efectivo'}</span>
          )}
          {cur.pagoEstado && (
            <span className={`tag estado-${cur.pagoEstado}`}>{pagoEstadoLabel(cur)}</span>
          )}
        </div>
        <ContactRow label="Alumno" tel={cur.whatsappAlumno} />
        <ContactRow label="Contrata" tel={cur.whatsappContrata} />
        {cur.registradoPor && (
          <div className="contact-row"><b>Registró:</b> {REGISTRADORES[cur.registradoPor] || cur.registradoPor}</div>
        )}
        <div className="nav-buttons">
          <button
            className="btn-prev"
            disabled={clampedIndex === 0}
            onClick={() => setPointerIndex(clampedIndex - 1)}
          >
            ◂ Anterior
          </button>
          <button
            className="btn-next"
            disabled={clampedIndex >= list.length - 1}
            onClick={() => setPointerIndex(clampedIndex + 1)}
          >
            Siguiente ▸
          </button>
        </div>
        <div className="counter">{clampedIndex + 1} de {list.length}</div>
      </div>

      {upcoming.length > 0 && (
        <>
          <div className="upcoming-label">A continuación</div>
          {upcoming.map((u) => (
            <div className="upcoming-item" key={u.id}>
              <div className="thumb">
                {u.fotoURL ? <img src={u.fotoURL} alt="" /> : <span className="init">{initials(u)}</span>}
              </div>
              <SeatBadge fila={u.fila} numero={u.numero} />
              <div>
                <div className="name">{u.nombre} {u.apellido}</div>
                <div className="carrera">{u.carrera || ''}</div>
              </div>
            </div>
          ))}
        </>
      )}
    </>
  );
}

function ContactRow({ label, tel }) {
  const link = waLink(tel);
  return (
    <div className="contact-row">
      <span><b>{label}:</b> {tel || '—'}</span>
      {link && (
        <a className="wa-btn" href={link} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      )}
    </div>
  );
}
