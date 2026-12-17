const TABS = [
  { key: 'siguiente', label: 'Siguiente' },
  { key: 'lista', label: 'Lista' },
  { key: 'agregar', label: 'Agregar' },
];

export function Header({ count, view, onChangeView, dias, dia, conteo, onChangeDia }) {
  return (
    <>
      <div className="header">
        <div className="brand">Lexium</div>
        <h1>Orden de graduados</h1>
        <div className="sub">
          {count} registro{count === 1 ? '' : 's'} capturado{count === 1 ? '' : 's'} · en vivo
        </div>
        <div className="day-switch">
          {dias.map((d) => (
            <button
              key={d.key}
              className={`day-pill${dia === d.key ? ' active' : ''}`}
              onClick={() => onChangeDia(d.key)}
            >
              {d.label} <span className="day-count">{conteo[d.key] || 0}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`tab${view === t.key ? ' active' : ''}`}
            onClick={() => onChangeView(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </>
  );
}
