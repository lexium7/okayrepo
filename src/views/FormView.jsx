import { useEffect, useRef, useState } from 'react';
import { SERVICIOS, REGISTRADORES, DIAS } from '../lib/constants';
import { PhotoCropper } from '../components/PhotoCropper';

function emptyDraft(defaultDia) {
  return {
    nombre: '', apellido: '', fila: '', numero: '',
    carrera: '', whatsappAlumno: '', whatsappContrata: '',
    servicio: 'rafaga_basica', pago: 'efectivo',
    dia: defaultDia || '', registradoPor: '',
  };
}

export function FormView({ editingStudent, defaultDia, onSave, onCancel, onDelete }) {
  const [draft, setDraft] = useState(() => editingStudent ? { ...editingStudent } : emptyDraft(defaultDia));
  const [photoFile, setPhotoFile] = useState(null);
  // Foto original tal como salió de la cámara/galería, para poder re-ajustarla.
  const [rawPhoto, setRawPhoto] = useState(null);
  const [cropping, setCropping] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(editingStudent?.fotoURL || '');
  const [saving, setSaving] = useState(false);
  const objectUrlRef = useRef(null);

  useEffect(() => {
    setDraft(editingStudent ? { ...editingStudent } : emptyDraft(defaultDia));
    setPhotoFile(null);
    setRawPhoto(null);
    setCropping(false);
    setPhotoPreview(editingStudent?.fotoURL || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingStudent?.id]);

  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  function setField(field, value) {
    setDraft((d) => ({ ...d, [field]: value }));
  }

  function handlePhoto(input) {
    const file = input.files[0];
    input.value = ''; // permite volver a elegir la misma foto
    if (!file) return;
    setRawPhoto(file);
    setCropping(true);
  }

  function handleCropped(blob) {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(blob);
    objectUrlRef.current = url;
    setPhotoFile(blob);
    setPhotoPreview(url);
    setCropping(false);
  }

  async function handleSave() {
    if (!draft.nombre || !draft.apellido) {
      alert('Falta nombre o apellido.');
      return;
    }
    if (!draft.fila || draft.numero === '' || draft.numero === null) {
      alert('Falta el asiento (fila y número).');
      return;
    }
    if (!draft.dia) {
      alert('Falta el día de la ceremonia.');
      return;
    }
    if (!editingStudent && !draft.registradoPor) {
      alert('Falta quién registró.');
      return;
    }
    setSaving(true);
    try {
      await onSave(
        editingStudent?.id ?? null,
        { ...draft, numero: parseInt(draft.numero, 10) || 0 },
        photoFile
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="form-title">{editingStudent ? 'Editar registro' : 'Nuevo pedido'}</div>

      <div className="photo-preview">
        {photoPreview ? <img src={photoPreview} alt="" /> : <span className="noimg">Sin foto todavía</span>}
      </div>
      <div className="photo-buttons">
        <button type="button" onClick={() => document.getElementById('fileCamera').click()}>📷 Tomar foto</button>
        <button type="button" onClick={() => document.getElementById('fileGallery').click()}>🖼️ Elegir de galería</button>
      </div>
      {rawPhoto && (
        <button type="button" className="btn-adjust" onClick={() => setCropping(true)}>✂️ Ajustar foto</button>
      )}
      <input type="file" id="fileCamera" accept="image/*" capture="environment" style={{ display: 'none' }}
        onChange={(e) => handlePhoto(e.target)} />
      <input type="file" id="fileGallery" accept="image/*" style={{ display: 'none' }}
        onChange={(e) => handlePhoto(e.target)} />
      {cropping && rawPhoto && (
        <PhotoCropper file={rawPhoto} onDone={handleCropped} onCancel={() => setCropping(false)} />
      )}

      <div className="field">
        <label>Día de ceremonia</label>
        <div className="radio-group">
          {DIAS.map((d) => (
            <div
              key={d.key}
              className={`radio-pill${draft.dia === d.key ? ' selected' : ''}`}
              onClick={() => setField('dia', d.key)}
            >
              {d.label}
            </div>
          ))}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label>Nombre</label>
          <input type="text" value={draft.nombre} onChange={(e) => setField('nombre', e.target.value)} />
        </div>
        <div className="field">
          <label>Apellido</label>
          <input type="text" value={draft.apellido} onChange={(e) => setField('apellido', e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label>Asiento</label>
        <div className="seat-row">
          <div className="field">
            <input type="text" placeholder="Fila (ej. Q)" maxLength={3} value={draft.fila}
              onChange={(e) => setField('fila', e.target.value.toUpperCase())} />
          </div>
          <div className="field">
            <input type="number" placeholder="Número" value={draft.numero}
              onChange={(e) => setField('numero', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="field">
        <label>Carrera</label>
        <input type="text" value={draft.carrera} onChange={(e) => setField('carrera', e.target.value)} />
      </div>

      <div className="field">
        <label>WhatsApp del alumno</label>
        <input type="tel" value={draft.whatsappAlumno} onChange={(e) => setField('whatsappAlumno', e.target.value)} />
      </div>

      <div className="field">
        <label>WhatsApp de quien contrata</label>
        <input type="tel" value={draft.whatsappContrata} onChange={(e) => setField('whatsappContrata', e.target.value)} />
      </div>

      <div className="field">
        <label>Servicio</label>
        <div className="radio-group">
          {Object.entries(SERVICIOS).map(([key, label]) => (
            <div
              key={key}
              className={`radio-pill${draft.servicio === key ? ' selected' : ''}`}
              onClick={() => setField('servicio', key)}
            >
              {label}
            </div>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Forma de pago</label>
        <div className="radio-group">
          {['efectivo', 'tarjeta'].map((key) => (
            <div
              key={key}
              className={`radio-pill${draft.pago === key ? ' selected' : ''}`}
              onClick={() => setField('pago', key)}
            >
              {key === 'tarjeta' ? 'Tarjeta' : 'Efectivo'}
            </div>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Registró</label>
        <div className="radio-group">
          {Object.entries(REGISTRADORES).map(([key, label]) => (
            <div
              key={key}
              className={`radio-pill${draft.registradoPor === key ? ' selected' : ''}`}
              onClick={() => setField('registradoPor', key)}
            >
              {label}
            </div>
          ))}
        </div>
      </div>

      <div className="form-actions">
        <button className="btn-cancel" type="button" onClick={onCancel} disabled={saving}>Cancelar</button>
        <button className="btn-save" type="button" onClick={handleSave} disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
      {editingStudent && (
        <button className="btn-delete" type="button" onClick={() => onDelete(editingStudent.id)} disabled={saving}>
          Eliminar este registro
        </button>
      )}
    </>
  );
}
